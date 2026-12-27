#!/usr/bin/env node
// Run after changing app.js or data.js. No Jekyll build or web server is needed.
// With Node + Playwright + Chromium: node scripts/prerender-boards.cjs [--check]
// Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium.
const { chromium } = require("playwright");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");

const root = path.resolve(__dirname, "..");
const check = process.argv.includes("--check");
const table = /(<table id="board">\s*<caption[^>]*>[^<]*<\/caption>\s*<thead>)[\s\S]*?(<\/thead>\s*<tbody>)[\s\S]*?(<\/tbody>)/;
const captions = /<p class="result-meta" id="(caption|tableCaption)">[^<]*<\/p>/g;

async function prerender(browser, slug, zh) {
  const rel = `_includes/portfolio/posts/${slug}${zh ? ".zh" : ""}.html`;
  const file = path.join(root, rel);
  const src = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  assert(table.test(src), `Missing leaderboard in ${rel}`);
  // Use the real article head, including its stylesheets. A populated but
  // hidden chart is a failed render, even if the static table still matches.
  const body = src.replace(/{%[\s\S]*?%}/g, "").replace(table, "$1$2$3");
  const origin = "https://board.invalid";
  const page = await browser.newPage({ serviceWorkers: "block" });
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === "/") {
      return route.fulfill({ contentType: "text/html; charset=utf-8", body });
    }
    if (url.pathname.startsWith("/portfolio/reader/")) {
      const asset = path.join(root, url.pathname);
      if (fs.existsSync(asset)) return route.fulfill({ path: asset });
      errors.push("Missing reader asset " + url.pathname);
    }
    return route.abort();
  });
  await page.goto(origin + "/");
  await page.evaluate(() => document.fonts.ready);
  assert.deepEqual(errors, [], rel);
  const scatter = slug === "venusrem-harness";
  const marks = page.locator(scatter ? "#figureChart .scatter-point .dot" : "#figureChart .figure-bar");
  const controls = page.locator(scatter ? "#datasetSeg button" : "#taskSeg button");
  const checkFigure = async () => {
    assert(await controls.first().isVisible(), "Hidden filters in " + rel);
    assert(await marks.count() > 0 && await marks.first().isVisible(), "Missing chart in " + rel);
    assert(await page.locator("#board tbody tr").first().isVisible(), "Missing table in " + rel);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      "Page overflow in " + rel);
  };
  await checkFigure();
  if (scatter) assert.equal(await marks.count(), 71, rel);
  const result = await page.evaluate(() => {
    const board = document.getElementById("board");
    const rows = Array.from(board.tBodies[0].rows);
    // Static headers should not offer sorting controls without JavaScript.
    board.tHead.querySelectorAll("th").forEach(th => {
      th.classList.remove("sortable");
      const button = th.querySelector("button");
      if (button) {
        if (button.dataset.sorted) th.setAttribute("aria-sort", button.textContent.includes("↓") ? "descending" : "ascending");
        button.replaceWith(...button.childNodes);
      }
    });
    const htmlRows = section => Array.from(section.rows, row => row.outerHTML.replace(/>\s+</g, "><"));
    return {
      headers: htmlRows(board.tHead),
      rows: htmlRows(board.tBodies[0]),
      scores: rows.map(tr => Array.from(tr.querySelectorAll("td:not(.model-cell)"), td => td.textContent)),
      meta: Object.fromEntries([...document.querySelectorAll(".result-meta")].map(p => [p.id, p.outerHTML])),
    };
  });
  await page.setViewportSize({ width: 360, height: 800 });
  await checkFigure();
  if (scatter) {
    const select = (seg, id) => page.locator("#" + seg + " [data-id='" + id + "']").click();
    const chosen = page.locator(".p23bin[aria-pressed=true]");
    await select("categorySeg", "msa_low");
    assert.equal(await page.locator("#compareModel option:not([value=''])").count(), 23, rel);
    assert.equal(await chosen.locator(".p23raw b").textContent(), "0.498", rel);
    assert.equal(await chosen.locator(".p23venus b").textContent(), "0.553", rel);
    await select("binSeg", "msa_high");
    assert.equal(await chosen.locator(".p23raw b").textContent(), "0.612", rel);
    await select("categorySeg", "human");
    assert.equal(await page.locator(".p23bin").count(), 4, rel);
    await page.locator(".p23bin[data-bin=virus]").click();
    assert.equal(await chosen.locator(".p23venus b").textContent(), "0.540", rel);
    await select("categorySeg", "depth_1");
    assert.equal(await page.locator(".p23bin").count(), 5, rel);
    assert.equal(await page.locator(".p23bin .p23raw").count(), 0, rel);
    await select("binSeg", "depth_2");
    assert.match(await page.locator(".p23difference").textContent(), /\+0\.059$/, rel);
    await select("scopeSeg", "all");
    assert.equal(await page.locator("#compareModel option:not([value=''])").count(), 97, rel);
    assert.match(await page.locator(".p23difference").textContent(), /\+0\.039$/, rel);
    await select("binSeg", "depth_5");
    assert.equal(await page.locator("#board tbody tr").first().locator("td").nth(2).textContent(), "0.473", rel);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), rel);
    await select("scopeSeg", "paper");
    await select("categorySeg", "activity");
    await checkFigure();
    await select("categorySeg", "overall");
    await checkFigure();
    assert.equal(await marks.count(), 71, rel);
  }
  // Switch each dataset or task through the same controls readers use.
  let previous = await page.locator("#figureTitle").textContent();
  for (let i = 1; i < await controls.count(); i++) {
    await controls.nth(i).click();
    await checkFigure();
    const current = await page.locator("#figureTitle").textContent();
    assert.notEqual(current, previous, rel);
    previous = current;
  }
  assert.deepEqual(errors, [], rel);
  await page.close();
  assert(result.headers.length === 1 && result.rows.length > 0, `Empty leaderboard in ${rel}`);
  const block = lines => "\n            " + lines.join("\n            ") + "\n          ";
  const out = src.replace(captions, (_, id) => {
    assert(result.meta[id] && !/Loading|加载中/.test(result.meta[id]), `Missing caption ${id}`);
    return result.meta[id];
  }).replace(table, (_, head, between, end) =>
    head + block(result.headers) + between + block(result.rows) + end);
  console.log(`${rel} · ${result.rows.length} rows${src === out ? "" : check ? " (stale)" : " (updated)"}`);
  return { file, out, stale: src !== out, scores: result.scores };
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
  const pages = [];
  try {
    for (const slug of ["venusrem-harness", "venusx"]) {
      const en = await prerender(browser, slug, false);
      const zh = await prerender(browser, slug, true);
      assert.deepEqual(en.scores, zh.scores, `Different score columns in ${slug}`);
      pages.push(en, zh);
    }
  } finally {
    await browser.close();
  }
  for (const { file, out, stale } of pages) {
    if (!stale) continue;
    if (check) process.exitCode = 1;
    else fs.writeFileSync(file, out);
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
