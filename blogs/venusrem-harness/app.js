(() => {
  const DATA = window.VRH;
  if (!DATA) return;

  const zh = document.documentElement.lang === "zh-CN";
  const labelsZH = {
    "Overall": "总体",
    "Activity": "活性",
    "Binding": "结合",
    "Expression": "表达",
    "Organismal": "生物体适应度",
    "Stability": "稳定性",
    "Human": "人类",
    "Other euk.": "其他真核",
    "Prokaryote": "原核",
    "Virus": "病毒",
    "Low MSA": "浅比对",
    "Med. MSA": "中等深度",
    "High MSA": "深比对",
    "Mut. 1": "单突变",
    "Mut. 2": "双突变",
    "Mut. 3": "三突变",
    "Mut. 4": "四突变",
    "Mut. 5+": "五处及以上",
    "PPI binding": "蛋白质相互作用",
    "Selectivity": "选择性",
    "DTI binding": "药物结合",
    "Fitness": "适应度",
    "Cell entry": "细胞进入",
    "Immune escape": "免疫逃逸",
    "Structure-aware": "结构感知",
    "Inverse folding": "逆折叠",
    "Masked LM": "掩码语言模型",
    "Autoregressive LM": "自回归语言模型",
    "Sequence–structure–evolution": "序列、结构与进化",
    "Structure–evolution": "结构与进化",
    "Sequence–structure": "序列与结构",
    "Evolution": "进化",
    "Sequence": "序列",
    "Sequence–evolution": "序列与进化",
    "Model": "模型",
    "Top-recall": "Top 召回率",
  };
  const local = (value) => zh ? (labelsZH[value] ?? value) : value;

  const TYPE_COLOR = {
    structure: "#2878b5",
    inverse: "#3a923a",
    masked: "#e1812c",
    ar: "#c33c54",
    evo: "#4e7492",
    other: "#7a736b",
  };
  const TYPE_ORDER = ["structure", "inverse", "masked", "ar", "evo", "other"];

  const state = {
    dataset: "proteingym",
    boardDataset: "proteingym",
    category: "overall",
    metric: "spearman",
    hiddenTypes: new Set(),
    page: 1,
  };
  const PAGE_SIZE = 10;

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const datasetOf = () => DATA.datasets.find((d) => d.id === state.dataset) || DATA.datasets[0];
  const boardDatasetOf = () => DATA.datasets.find((d) => d.id === state.boardDataset) || DATA.datasets[0];
  const boardCategoriesOf = () => boardDatasetOf().boardCategories || boardDatasetOf().categories;
  const metricLabel = () => DATA.metrics.find((m) => m.id === state.metric)?.label || state.metric;
  const categoryLabel = () =>
    datasetOf().categories.find((c) => c.id === state.category)?.label || state.category;

  const typesFor = () => {
    const seen = new Map();
    DATA.configs.forEach((r) => {
      if (!seen.has(r.type)) seen.set(r.type, r.typeLabel);
    });
    return TYPE_ORDER.filter((id) => seen.has(id)).map((id) => ({ id, label: seen.get(id) }));
  };

  const fmt = (value) => {
    if (value == null || !Number.isFinite(+value)) return "—";
    return (+value).toFixed(3);
  };

  const fmtDelta = (value) => {
    if (value == null || !Number.isFinite(+value)) return "";
    const n = +value;
    const text = n.toFixed(3);
    return n > 0 ? `+${text}` : text;
  };

  const ensureState = () => {
    if (state.dataset === "official") state.dataset = "proteingym";
    if (state.boardDataset === "official") state.boardDataset = "proteingym";
    if (!DATA.datasets.some((d) => d.id === state.dataset)) state.dataset = "proteingym";
    if (!DATA.datasets.some((d) => d.id === state.boardDataset)) state.boardDataset = "proteingym";
    if (!DATA.metrics.some(m => m.id === state.metric)) state.metric = "spearman";
    if (state.metric !== "spearman") state.category = "overall";
    const cats = datasetOf().categories;
    if (!cats.some((c) => c.id === state.category)) state.category = "overall";
  };

  const rawOf = (row) => {
    if (state.metric === "spearman") return row.spearman[state.dataset].raw[state.category];
    return row.metrics[state.dataset][state.metric].raw;
  };
  const vrhOf = (row) => {
    if (state.metric === "spearman") return row.spearman[state.dataset].vrh[state.category];
    return row.metrics[state.dataset][state.metric].vrh;
  };

  const currentRows = () => DATA.configs.filter((r) => !state.hiddenTypes.has(r.type));

  const isVenusREM2 = (row) => row.highlight || row.model === "VenusREM2";

  const modelNote = (row) => {
    if (isVenusREM2(row)) return "Sequence–structure–evolution";
    if (row.typeLabel) return row.typeLabel;
    if (row.type === "inverse") return "Inverse folding";
    if (row.type === "structure") return "Structure-aware";
    if (row.type === "masked") return "Masked LM";
    if (row.type === "ar") return "Autoregressive LM";
    if (row.type === "evo") return "Evolution";
    return "";
  };

  const tableScore = (row, category) => {
    if (state.boardDataset === "proteingym") return row.scores[category];
    const block = row.spearman[state.boardDataset];
    return isVenusREM2(row) ? block.vrh[category] : block.raw[category];
  };

  const tableRows = () => {
    const rows = state.boardDataset === "proteingym" ? DATA.officialProteinGym : DATA.configs;
    return [...rows].sort((a, b) => {
      const av = tableScore(a, "overall");
      const bv = tableScore(b, "overall");
      return (bv == null ? -Infinity : bv) - (av == null ? -Infinity : av);
    });
  };

  const sortRows = (rows) =>
    [...rows].sort((a, b) => {
      const av = vrhOf(a);
      const bv = vrhOf(b);
      const an = av == null ? -Infinity : av;
      const bn = bv == null ? -Infinity : bv;
      return bn - an;
    });

  const bindSeg = (root, onPick) => {
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      onPick(btn);
    });
  };

  const renderSeg = (el, items, current) => {
    el.innerHTML = items
      .map(
        (item) =>
          `<button type="button" data-id="${esc(item.id)}" aria-pressed="${item.id === current}">${esc(local(item.label))}</button>`
      )
      .join("");
  };

  const renderControls = () => {
    ensureState();
    const datasetItems = DATA.datasets.map((d) => ({ id: d.id, label: d.label }));
    renderSeg(document.getElementById("datasetSeg"), datasetItems, state.dataset);
    renderSeg(document.getElementById("datasetSegBoard"), datasetItems, state.boardDataset);

    const catWrap = document.getElementById("categoryControl");
    catWrap.hidden = state.metric !== "spearman";
    renderSeg(document.getElementById("categorySeg"), datasetOf().categories, state.category);
    renderSeg(document.getElementById("metricSeg"), DATA.metrics, state.metric);

    document.getElementById("typeFilters").innerHTML = typesFor()
      .map((t) => {
        const on = !state.hiddenTypes.has(t.id);
        return `<button type="button" class="type-chip" data-type="${esc(t.id)}" aria-pressed="${on}" style="--chip:${TYPE_COLOR[t.id]}"><i></i>${esc(local(t.label))}</button>`;
      })
      .join("");
  };

  const pageCount = (rows) => Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const pageStart = (rows) => (Math.min(state.page, pageCount(rows)) - 1) * PAGE_SIZE;
  const pageRows = (rows) => rows.slice(pageStart(rows), pageStart(rows) + PAGE_SIZE);

  const niceTicks = (lo, hi) => {
    const span = Math.max(hi - lo, 0.04);
    const raw = span / 5;
    const mag = 10 ** Math.floor(Math.log10(raw));
    const norm = raw / mag;
    const step = (norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10) * mag;
    const start = Math.ceil((lo - 1e-9) / step) * step;
    const ticks = [];
    for (let v = start; v <= hi + step * 0.01; v += step) ticks.push(+v.toFixed(6));
    return ticks;
  };

  const renderChart = (rows) => {
    const points = rows
      .map((r) => {
        const raw = rawOf(r);
        const vrh = vrhOf(r);
        if (raw == null || vrh == null) return null;
        return { row: r, raw, vrh, delta: vrh - raw };
      })
      .filter(Boolean);
    const bestRaw = points.length ? Math.max(...points.map((p) => p.raw)) : 0;

    const vals = points.flatMap((p) => [p.raw, p.vrh]);
    let lo = vals.length ? Math.min(...vals) : 0;
    let hi = vals.length ? Math.max(...vals) : 1;
    const span0 = Math.max(hi - lo, 0.04);
    lo -= span0 * 0.08;
    hi += span0 * 0.12;
    const ticks = niceTicks(lo, hi);
    const digits = hi - lo < 0.25 ? 3 : 2;

    const plotW = Math.max(260, Math.min(880, document.getElementById("figureChart").clientWidth - 80));
    const plotH = 292;
    const pad = { l: 58, r: 22, t: 12, b: 46 };
    const W = pad.l + plotW + pad.r;
    const H = pad.t + plotH + pad.b;
    const xOf = (v) => pad.l + ((v - lo) / (hi - lo)) * plotW;
    const yOf = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;

    const grid = ticks
      .map((t) => {
        const x = xOf(t);
        const y = yOf(t);
        return `<line x1="${x.toFixed(1)}" y1="${pad.t}" x2="${x.toFixed(1)}" y2="${pad.t + plotH}" stroke="#efe8df"/>
          <line x1="${pad.l}" y1="${y.toFixed(1)}" x2="${pad.l + plotW}" y2="${y.toFixed(1)}" stroke="#efe8df"/>
          <text class="tick-label" x="${x.toFixed(1)}" y="${pad.t + plotH + 16}" text-anchor="middle">${t.toFixed(digits)}</text>
          <text class="tick-label" x="${pad.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end">${t.toFixed(digits)}</text>`;
      })
      .join("");

    const liftBand = `<polygon points="${xOf(lo).toFixed(1)},${yOf(lo).toFixed(1)} ${xOf(lo).toFixed(1)},${yOf(hi).toFixed(1)} ${xOf(hi).toFixed(1)},${yOf(hi).toFixed(1)}" fill="#e7f0f5" opacity="0.55"/>`;
    const diag = `<line x1="${xOf(lo).toFixed(1)}" y1="${yOf(lo).toFixed(1)}" x2="${xOf(hi).toFixed(1)}" y2="${yOf(hi).toFixed(1)}" stroke="#8a8178" stroke-width="1.4" stroke-dasharray="5 4"/>
      <text class="diag-label" x="${xOf(lo + (hi - lo) * 0.16).toFixed(1)}" y="${(yOf(lo + (hi - lo) * 0.16) + 16).toFixed(1)}" fill="#8a8178">${zh ? "校正前后相同" : "Raw = harness"}</text>`;

    const refY = yOf(bestRaw);
    const ref = `<line x1="${pad.l}" y1="${refY.toFixed(1)}" x2="${pad.l + plotW}" y2="${refY.toFixed(1)}" stroke="#9b5d2e" stroke-width="1.2" stroke-dasharray="3 4" opacity="0.85"/>
      <text class="ref-label" x="${pad.l + 8}" y="${(refY - 6).toFixed(1)}" fill="#9b5d2e">${zh ? "原始最高分" : "Best raw"} ${fmt(bestRaw)}</text>`;

    const stems = points
      .map((p) => {
        const x = xOf(p.raw);
        return `<line class="scatter-stem" x1="${x.toFixed(1)}" y1="${yOf(p.raw).toFixed(1)}" x2="${x.toFixed(1)}" y2="${yOf(p.vrh).toFixed(1)}" stroke="#3f6f96" stroke-width="1.3" opacity="0.38"/>`;
      })
      .join("");

    const labeledPoints = [];
    const bestPoint = [...points].sort((a, b) => b.vrh - a.vrh)[0];
    const maxGain = [...points].sort((a, b) => b.delta - a.delta)[0];
    if (bestPoint) labeledPoints.push(bestPoint);
    if (maxGain && maxGain.row.id !== bestPoint?.row.id) labeledPoints.push(maxGain);
    const placed = [];
    const labelMarkup = labeledPoints
      .map((p) => {
        const x = xOf(p.raw);
        const y = yOf(p.vrh);
        const candidates = [
          { tx: x + 10, ty: y - 10, anchor: "start" },
          { tx: x - 10, ty: y - 10, anchor: "end" },
          { tx: x + 10, ty: y + 16, anchor: "start" },
          { tx: x - 10, ty: y + 16, anchor: "end" },
          { tx: x, ty: y - 14, anchor: "middle" },
          { tx: x - 12, ty: y + 22, anchor: "end" },
          { tx: x + 12, ty: y - 18, anchor: "start" },
          { tx: x - 12, ty: y - 18, anchor: "end" },
        ];
        const overlapsPoint = (left, right, top, bottom) =>
          points.some((q) => {
            if (q.row.id === p.row.id) return false;
            const qx = xOf(q.raw);
            const qy = yOf(q.vrh);
            return qx >= left - 6 && qx <= right + 6 && qy >= top - 6 && qy <= bottom + 6;
          });
        const pick =
          candidates.find((c) => {
            const w = p.row.model.length * 6.1;
            const left = c.anchor === "start" ? c.tx : c.anchor === "end" ? c.tx - w : c.tx - w / 2;
            const right = left + w;
            const top = c.ty - 11;
            const bottom = c.ty + 3;
            if (left < pad.l + 2 || right > pad.l + plotW - 2 || top < pad.t + 2 || bottom > pad.t + plotH - 2) return false;
            if (placed.some((b) => left < b.right && right > b.left && top < b.bottom && bottom > b.top)) return false;
            return !overlapsPoint(left, right, top, bottom);
          }) ||
          candidates
            .map((c) => {
              const w = p.row.model.length * 6.1;
              const left = c.anchor === "start" ? c.tx : c.anchor === "end" ? c.tx - w : c.tx - w / 2;
              const right = left + w;
              const overflow =
                Math.max(0, pad.l + 2 - left) +
                Math.max(0, right - (pad.l + plotW - 2)) +
                Math.max(0, pad.t + 2 - (c.ty - 11)) +
                Math.max(0, c.ty + 3 - (pad.t + plotH - 2));
              return { c, overflow };
            })
            .sort((a, b) => a.overflow - b.overflow)[0].c;
        const w = p.row.model.length * 6.1;
        let anchor = pick.anchor;
        let tx = pick.tx;
        let left = anchor === "start" ? tx : anchor === "end" ? tx - w : tx - w / 2;
        if (left + w > pad.l + plotW - 2) {
          anchor = "end";
          tx = pad.l + plotW - 4;
          left = tx - w;
        }
        if (left < pad.l + 2) {
          anchor = "start";
          tx = pad.l + 4;
          left = tx;
        }
        placed.push({ left, right: left + w, top: pick.ty - 11, bottom: pick.ty + 3 });
        return `<text class="point-label" x="${tx.toFixed(1)}" y="${pick.ty.toFixed(1)}" text-anchor="${anchor}">${esc(p.row.model)}</text>`;
      })
      .join("");

    const dots = points
      .map((p) => {
        const x = xOf(p.raw);
        const y = yOf(p.vrh);
        const color = TYPE_COLOR[p.row.type] || "#7a736b";
        return `<g class="scatter-point" tabindex="0" data-id="${esc(p.row.id)}" data-model="${esc(p.row.model)}" data-raw="${fmt(p.raw)}" data-vrh="${fmt(p.vrh)}" data-delta="${fmtDelta(p.delta)}">
          <circle class="hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="transparent"/>
          <circle class="dot" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6" fill="${color}" stroke="#fffefa" stroke-width="1.2"/>
        </g>`;
      })
      .join("");

    const metric = metricLabel();
    document.getElementById("figureTitle").textContent =
      `${datasetOf().label} · ${local(metric)} · ${local(state.metric === "spearman" ? categoryLabel() : "Overall")}`;
    document.getElementById("figureChart").innerHTML = `
      <svg class="scatter-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${zh ? "校正前后得分散点图" : "Scatter plot of raw versus harness"} ${esc(local(metric))}">
        <rect class="plot-bg" x="${pad.l}" y="${pad.t}" width="${plotW}" height="${plotH}" fill="#fffefa" stroke="#e2dbd2"/>
        ${liftBand}
        ${grid}
        ${diag}
        ${ref}
        ${stems}
        ${dots}
        ${labelMarkup}
        <text class="axis-label" x="${pad.l + plotW / 2}" y="${H - 12}" text-anchor="middle">${zh ? "校正前" : "Raw"} ${esc(local(metric))}</text>
        <text class="axis-label" transform="translate(16 ${pad.t + plotH / 2}) rotate(-90)" text-anchor="middle">${zh ? "校正后" : "Harness"} ${esc(local(metric))}</text>
      </svg>
      <div class="scatter-tip" hidden></div>
      <div class="scatter-legend">
        <span class="is-diag"><i></i>${zh ? "无变化" : "No change"}</span>
        <span class="is-stem"><i></i>${zh ? "校正增益" : "Harness gain"}</span>
        <span class="is-ref"><i></i>${zh ? "原始最高分" : "Best raw score"}</span>
      </div>`;
    document.getElementById("figureNote").textContent =
      zh ? "每个点代表一种模型配置。悬停或轻触圆点，查看模型名称和校正前后的得分。" : "Each point is one model. Hover a point to see the model name, raw score, and harness score.";
    bindChart(rows);
  };

  const bindChart = (rows) => {
    const root = document.getElementById("figureChart");
    const svg = root.querySelector(".scatter-svg");
    const tip = root.querySelector(".scatter-tip");
    const points = [...root.querySelectorAll(".scatter-point")];
    const nearestPoint = (evt, maxDist = 18) => {
      let best = null;
      let bestDist = maxDist;
      points.forEach((el) => {
        const dot = el.querySelector(".dot").getBoundingClientRect();
        const dist = Math.hypot(evt.clientX - (dot.left + dot.width / 2), evt.clientY - (dot.top + dot.height / 2));
        if (dist < bestDist) {
          bestDist = dist;
          best = el;
        }
      });
      return best;
    };
    const showTip = (el, evt) => {
      points.forEach((n) => n.classList.toggle("is-active", n === el));
      tip.hidden = false;
      tip.innerHTML = `<strong>${esc(el.dataset.model)}</strong>
        <div><span>${zh ? "校正前" : "Raw"}</span><b>${esc(el.dataset.raw)}</b></div>
        <div><span>${zh ? "校正后" : "Harness"}</span><b>${esc(el.dataset.vrh)}</b></div>`;
      const box = root.getBoundingClientRect();
      const tipW = tip.offsetWidth || 168;
      const tipH = tip.offsetHeight || 72;
      let left = (evt?.clientX ?? box.left + 24) - box.left + 14;
      let top = (evt?.clientY ?? box.top + 24) - box.top - tipH - 10;
      if (left + tipW > box.width - 8) left = box.width - tipW - 8;
      if (left < 8) left = 8;
      if (top < 8) top = (evt?.clientY ?? box.top + 24) - box.top + 16;
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    };
    const hideTip = () => {
      tip.hidden = true;
      points.forEach((n) => n.classList.remove("is-active"));
    };
    const openRank = (el) => {
      if (state.boardDataset !== state.dataset) return;
      const idx = tableRows().findIndex((r) => r.model === el.dataset.model || r.id === el.dataset.id);
      if (idx < 0) return;
      state.page = Math.floor(idx / PAGE_SIZE) + 1;
      render();
      document.getElementById("board").scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    svg.addEventListener("mousemove", (e) => {
      const el = nearestPoint(e);
      if (!el) {
        hideTip();
        return;
      }
      showTip(el, e);
    });
    svg.addEventListener("mouseleave", hideTip);
    svg.addEventListener("click", (e) => {
      const el = nearestPoint(e);
      if (el) openRank(el);
    });
    points.forEach((el) => {
      el.addEventListener("focus", (e) => showTip(el, e));
      el.addEventListener("blur", hideTip);
    });
  };

  const renderTable = (rows) => {
    const table = document.getElementById("board");
    const cats = boardCategoriesOf();
    const cols = [
      { key: "rank", label: "#", klass: "col-rank" },
      { key: "model", label: "Model", klass: "col-model" },
      ...cats.map((c) => ({
        key: c.id,
        label: c.label,
        klass: c.id === "overall" ? "col-mean" : "col-num",
      })),
    ];
    const best = {};
    cats.forEach((c) => {
      best[c.id] = Math.max(...rows.map((r) => tableScore(r, c.id)).filter((v) => v != null), -Infinity);
    });
    table.tHead.innerHTML = `<tr>${cols.map((c) => `<th class="${c.klass}" scope="col">${esc(local(c.label))}</th>`).join("")}</tr>`;
    const start = pageStart(rows);
    table.tBodies[0].innerHTML = pageRows(rows)
      .map((r, i) => {
        const sub = modelNote(r);
        const star = isVenusREM2(r) ? " ★" : "";
        const cells = cats
          .map((c) => {
            const v = tableScore(r, c.id);
            const isBest = v != null && v === best[c.id];
            const klass = c.id === "overall" ? "col-mean" : "col-num";
            return `<td class="${klass}${isBest ? " best" : ""}">${fmt(v)}</td>`;
          })
          .join("");
        return `<tr${isVenusREM2(r) ? ' class="is-ours"' : ""}>
          <td class="col-rank">${start + i + 1}</td>
          <td class="col-model model-cell" style="--dot:${TYPE_COLOR[r.type] || "#7a736b"}"><i></i>${esc(r.model)}${star}<small>${esc(local(sub))}</small></td>
          ${cells}
        </tr>`;
      })
      .join("");
  };

  const renderCaption = (rows) => {
    const ds = datasetOf();
    const extra = state.metric === "spearman" ? categoryLabel() : metricLabel();
    document.getElementById("caption").textContent =
      zh ? `${ds.label} · ${ds.assays} 组实验 · ${local(extra)} · ${rows.length} 种模型配置` : `${ds.label} · ${ds.assays} assays · ${extra} · ${rows.length} models`;
    const boardDs = boardDatasetOf();
    const board = tableRows();
    const note =
      state.boardDataset === "proteingym"
        ? "ProteinGym leaderboard across all categories. VenusREM2 is the new model."
        : `${boardDs.label} original scores across all categories, compared with VenusREM2.`;
    document.getElementById("tableCaption").textContent = zh
      ? `${boardDs.label} · ${board.length} 个模型 · ${state.boardDataset === "proteingym" ? "各类别得分，星号标出 VenusREM2" : "比较原始得分与 VenusREM2"}`
      : `${note} ${board.length} models.`;
  };

  // Only carry chart state across languages, never unrelated query parameters.
  const language = document.querySelector(".topbar .language");
  const syncLanguage = () => {
    if (!language) return;
    const target = new URL(language.href);
    const args = new URLSearchParams(location.search);
    target.search = "";
    for (const key of ["dataset", "board", "metric", "category", "page", "hide"]) {
      if (args.has(key)) target.searchParams.set(key, args.get(key));
    }
    target.hash = location.hash;
    language.href = target.href;
  };
  window.addEventListener("hashchange", syncLanguage);

  const syncUrl = () => {
    const url = new URL(location.href);
    url.searchParams.set("dataset", state.dataset);
    url.searchParams.set("board", state.boardDataset);
    url.searchParams.set("metric", state.metric);
    url.searchParams.set("category", state.category);
    url.searchParams.delete("view");
    if (state.page > 1) url.searchParams.set("page", String(state.page));
    else url.searchParams.delete("page");
    if (state.hiddenTypes.size) url.searchParams.set("hide", [...state.hiddenTypes].join(","));
    else url.searchParams.delete("hide");
    history.replaceState(null, "", url);
    syncLanguage();
  };

  const renderPager = (rows) => {
    const pager = document.getElementById("pager");
    const pages = pageCount(rows);
    if (state.page > pages) state.page = pages;
    if (pages <= 1) {
      pager.hidden = true;
      pager.innerHTML = "";
      return;
    }
    pager.hidden = false;
    const buttons = [];
    buttons.push(`<span class="pager-status">${pageStart(rows) + 1}–${Math.min(pageStart(rows) + PAGE_SIZE, rows.length)} / ${rows.length}</span>`);
    buttons.push(`<button type="button" data-page="${state.page - 1}" ${state.page <= 1 ? "disabled" : ""}>${zh ? "上一页" : "Prev"}</button>`);
    for (let i = 1; i <= pages; i += 1) {
      buttons.push(`<button type="button" data-page="${i}" ${i === state.page ? 'aria-current="page"' : ""}>${i}</button>`);
    }
    buttons.push(`<button type="button" data-page="${state.page + 1}" ${state.page >= pages ? "disabled" : ""}>${zh ? "下一页" : "Next"}</button>`);
    pager.innerHTML = buttons.join("");
  };

  const render = () => {
    ensureState();
    renderControls();
    const rows = sortRows(currentRows());
    const board = tableRows();
    if (state.page > pageCount(board)) state.page = pageCount(board);
    if (state.page < 1) state.page = 1;
    renderChart(rows);
    renderTable(board);
    renderCaption(rows);
    renderPager(board);
    syncUrl();
  };

  const readUrl = () => {
    const q = new URLSearchParams(location.search);
    state.hiddenTypes = new Set((q.get("hide") || "").split(",").filter(id => TYPE_ORDER.includes(id)));
    if (q.get("dataset")) state.dataset = q.get("dataset");
    if (q.get("board")) state.boardDataset = q.get("board");
    else if (q.get("dataset")) state.boardDataset = q.get("dataset");
    if (q.get("metric")) state.metric = q.get("metric");
    if (q.get("category")) state.category = q.get("category");
    if (q.get("page")) state.page = Math.max(1, parseInt(q.get("page"), 10) || 1);
  };

  const setNav = () => {
    const hash = location.hash || "#gains";
    document.querySelectorAll(".topbar nav a[href^='#']").forEach((a) => {
      a.setAttribute("aria-current", a.getAttribute("href") === hash ? "page" : "false");
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    readUrl();
    ensureState();

    bindSeg(document.getElementById("datasetSeg"), (btn) => {
      state.dataset = btn.dataset.id;
      state.hiddenTypes.clear();
      state.category = "overall";
      state.metric = "spearman";
      render();
    });
    bindSeg(document.getElementById("datasetSegBoard"), (btn) => {
      state.boardDataset = btn.dataset.id;
      state.page = 1;
      render();
    });
    bindSeg(document.getElementById("categorySeg"), (btn) => {
      state.category = btn.dataset.id;
      state.metric = "spearman";
      render();
    });
    bindSeg(document.getElementById("metricSeg"), (btn) => {
      state.metric = btn.dataset.id;
      if (state.metric !== "spearman") state.category = "overall";
      render();
    });
    document.getElementById("typeFilters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-type]");
      if (!btn) return;
      const id = btn.dataset.type;
      if (state.hiddenTypes.has(id)) state.hiddenTypes.delete(id);
      else state.hiddenTypes.add(id);
      render();
    });
    document.getElementById("pager").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-page]");
      if (!btn || btn.disabled) return;
      state.page = Number(btn.dataset.page);
      render();
    });
    if (typeof ResizeObserver === "function") {
      const box = document.getElementById("figureChart");
      let lastWidth = box.clientWidth;
      new ResizeObserver(() => {
        if (box.clientWidth !== lastWidth) {
          lastWidth = box.clientWidth;
          renderChart(sortRows(currentRows()));
        }
      }).observe(box);
    }
    window.addEventListener("hashchange", setNav);
    setNav();
    render();
  });
})();
