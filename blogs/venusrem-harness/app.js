(() => {
  const DATA = window.VRH;
  if (!DATA) return;

  const TYPE_COLOR = {
    structure: "#9b5d2e",
    inverse: "#9c5b4d",
    masked: "#3d7a78",
    ar: "#6b5b8a",
    evo: "#4e7492",
    other: "#7a736b",
  };
  const TYPE_ORDER = ["structure", "inverse", "masked", "ar", "evo", "other"];

  const state = {
    dataset: "proteingym",
    view: "harness",
    category: "overall",
    metric: "spearman",
    sortKey: "score",
    sortDir: -1,
    hiddenTypes: new Set(),
  };

  const esc = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c]));

  const datasetOf = () => DATA.datasets.find((d) => d.id === state.dataset) || DATA.datasets[0];
  const metricLabel = () => DATA.metrics.find((m) => m.id === state.metric)?.label || state.metric;
  const categoryLabel = () =>
    datasetOf().categories.find((c) => c.id === state.category)?.label || state.category;

  const typesFor = () => {
    const seen = new Map();
    const rows = state.dataset === "official" ? DATA.officialProteinGym : DATA.configs;
    rows.forEach((r) => {
      if (!seen.has(r.type)) seen.set(r.type, r.typeLabel);
    });
    return TYPE_ORDER.filter((id) => seen.has(id)).map((id) => ({ id, label: seen.get(id) }));
  };

  const fmt = (value) => {
    if (value == null || !Number.isFinite(+value)) return "—";
    return (+value).toFixed(3);
  };

  const ensureState = () => {
    if (state.dataset !== "official" && !DATA.datasets.some((d) => d.id === state.dataset)) {
      state.dataset = "proteingym";
    }
    if (state.dataset === "official") {
      state.view = "official";
      state.metric = "spearman";
      const cats = DATA.datasets[0].categories;
      if (!cats.some((c) => c.id === state.category)) state.category = "overall";
    } else {
      if (state.view === "official") state.view = "harness";
      if (state.metric !== "spearman") state.category = "overall";
      const cats = datasetOf().categories;
      if (!cats.some((c) => c.id === state.category)) state.category = "overall";
    }
  };

  const scoreOf = (row) => {
    if (state.dataset === "official") return row.scores[state.category];
    if (state.metric === "spearman") {
      const block = row.spearman[state.dataset];
      return state.view === "raw" ? block.raw[state.category] : block.vrh[state.category];
    }
    const block = row.metrics[state.dataset][state.metric];
    return state.view === "raw" ? block.raw : block.vrh;
  };

  const rawOf = (row) => {
    if (state.metric === "spearman") return row.spearman[state.dataset].raw[state.category];
    return row.metrics[state.dataset][state.metric].raw;
  };
  const vrhOf = (row) => {
    if (state.metric === "spearman") return row.spearman[state.dataset].vrh[state.category];
    return row.metrics[state.dataset][state.metric].vrh;
  };

  const currentRows = () => {
    if (state.dataset === "official") {
      return DATA.officialProteinGym.filter((r) => !state.hiddenTypes.has(r.type));
    }
    return DATA.configs.filter((r) => !state.hiddenTypes.has(r.type));
  };

  const valueOf = (row, key) => {
    if (key === "score") return scoreOf(row);
    if (key === "raw") return rawOf(row);
    if (key === "vrh") return vrhOf(row);
    if (key === "delta") return vrhOf(row) - rawOf(row);
    if (key.startsWith("c:")) {
      const cat = key.slice(2);
      if (state.dataset === "official") return row.scores[cat];
      const block = row.spearman[state.dataset];
      return state.view === "raw" ? block.raw[cat] : block.vrh[cat];
    }
    if (DATA.metrics.some((m) => m.id === key) && state.dataset !== "official") {
      const block = row.metrics[state.dataset][key];
      return state.view === "raw" ? block.raw : block.vrh;
    }
    return null;
  };

  const sortRows = (rows) => {
    const key = state.sortKey;
    const dir = state.sortDir;
    return [...rows].sort((a, b) => {
      if (key === "model") return a.model.localeCompare(b.model) * dir;
      if (key === "class") return a.typeLabel.localeCompare(b.typeLabel) * dir;
      const av = valueOf(a, key);
      const bv = valueOf(b, key);
      const an = av == null ? -Infinity : av;
      const bn = bv == null ? -Infinity : bv;
      return (an - bn) * dir;
    });
  };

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
          `<button type="button" data-id="${esc(item.id)}" aria-pressed="${item.id === current}">${esc(item.label)}</button>`
      )
      .join("");
  };

  const renderControls = () => {
    ensureState();
    renderSeg(document.getElementById("datasetSeg"), [
      ...DATA.datasets.map((d) => ({ id: d.id, label: d.label })),
      { id: "official", label: "ProteinGym official" },
    ], state.dataset);

    const views =
      state.dataset === "official"
        ? [{ id: "official", label: "Public board" }]
        : [
            { id: "harness", label: "Harness" },
            { id: "raw", label: "Raw" },
            { id: "paired", label: "Raw vs harness" },
          ];
    renderSeg(document.getElementById("viewSeg"), views, state.view);

    const cats = state.dataset === "official" ? DATA.datasets[0].categories : datasetOf().categories;
    const catWrap = document.getElementById("categoryControl");
    catWrap.hidden = state.dataset !== "official" && state.metric !== "spearman";
    renderSeg(document.getElementById("categorySeg"), cats, state.category);

    const metric = document.getElementById("metric");
    metric.innerHTML = (state.dataset === "official"
      ? [{ id: "spearman", label: "Spearman" }]
      : DATA.metrics
    )
      .map((m) => `<option value="${esc(m.id)}">${esc(m.label)}</option>`)
      .join("");
    metric.value = state.dataset === "official" ? "spearman" : state.metric;
    metric.disabled = state.dataset === "official";

    document.getElementById("typeFilters").innerHTML = typesFor()
      .map((t) => {
        const on = !state.hiddenTypes.has(t.id);
        return `<button type="button" class="type-chip" data-type="${esc(t.id)}" aria-pressed="${on}" style="--chip:${TYPE_COLOR[t.id]}"><i></i>${esc(t.label)}</button>`;
      })
      .join("");
  };

  const sortHead = (key, label) => {
    const on = state.sortKey === key;
    const arrow = on ? (state.sortDir < 0 ? "↓" : "↑") : "";
    return `<button type="button" data-sort="${esc(key)}" ${on ? 'data-sorted="1"' : ""} aria-label="Sort by ${esc(label)}">${esc(label)}${arrow ? `<span class="sort-mark">${arrow}</span>` : ""}</button>`;
  };

  const renderChart = (rows) => {
    const chartKey = state.view === "paired" ? "vrh" : "score";
    const values = rows.map((r) => valueOf(r, chartKey)).filter((v) => v != null);
    const max = values.length ? Math.max(...values) : 1;
    const min = Math.min(0, values.length ? Math.min(...values) : 0);
    const axisMax = Math.min(1, Math.ceil(Math.max(max, 0.05) * 20) / 20);
    const span = Math.max(axisMax - min, 0.001);
    const ticks = [min, (min + axisMax) / 2, axisMax];
    const chartRows = rows.slice(0, 14);
    const body = chartRows
      .map((r) => {
        const v = valueOf(r, chartKey);
        const color = TYPE_COLOR[r.type] || "#7a736b";
        const pct = v == null ? 0 : ((v - min) / span) * 100;
        const label = r.readout ? `${r.model}` : r.model;
        return `<div class="figure-row">
          <div class="figure-label"><i style="--dot:${color}"></i><span>${esc(label)}</span></div>
          <div class="figure-track"><div class="figure-bar" style="width:${Math.max(pct, 0).toFixed(2)}%;background:${color}"></div></div>
          <div class="figure-value">${fmt(v)}</div>
        </div>`;
      })
      .join("");
    const axis = ticks
      .map((t, i) => {
        const left = ((t - min) / span) * 100;
        const edge = i === 0 ? " is-first" : "";
        const last = i === ticks.length - 1 ? " is-last" : "";
        return `<span class="${(edge + last).trim()}" style="left:${left.toFixed(2)}%">${t.toFixed(2)}</span>`;
      })
      .join("");
    const titleBits = [
      state.dataset === "official" ? "ProteinGym official" : datasetOf().label,
      state.view === "paired" ? "Harness" : state.view === "raw" ? "Raw" : metricLabel(),
      state.metric === "spearman" || state.dataset === "official" ? categoryLabel() : metricLabel(),
    ];
    document.getElementById("figureTitle").textContent = titleBits.filter(Boolean).join(" · ");
    document.getElementById("figureChart").innerHTML =
      `${body}<div class="figure-axis-row"><div class="figure-label" aria-hidden="true"></div><div class="figure-axis">${axis}</div><div class="figure-value" aria-hidden="true"></div></div>`;
    document.getElementById("figureNote").textContent =
      rows.length > 14 ? `Showing the top 14 of ${rows.length} models on the current sort.` : "Higher is better. Color encodes model modality.";
  };

  const renderTable = (rows) => {
    const table = document.getElementById("board");
    const th = (c) => {
      const label = c.key === "rank" ? esc(c.label) : sortHead(c.key, c.label);
      return `<th class="sortable ${c.klass}" scope="col">${label}</th>`;
    };

    let cols;
    if (state.view === "paired" && state.dataset !== "official") {
      cols = [
        { key: "rank", label: "#", klass: "col-rank" },
        { key: "model", label: "Model", klass: "col-model" },
        { key: "raw", label: "Raw", klass: "col-num" },
        { key: "vrh", label: "Harness", klass: "col-mean" },
        { key: "delta", label: "Δ", klass: "col-num" },
      ];
    } else if (state.dataset === "official" || state.metric === "spearman") {
      const cats = state.dataset === "official" ? DATA.datasets[0].categories : datasetOf().categories;
      cols = [
        { key: "rank", label: "#", klass: "col-rank" },
        { key: "model", label: "Model", klass: "col-model" },
        ...cats.map((c) => ({
          key: `c:${c.id}`,
          label: c.label,
          klass: c.id === "overall" ? "col-mean" : "col-num",
        })),
      ];
    } else {
      cols = [
        { key: "rank", label: "#", klass: "col-rank" },
        { key: "model", label: "Model", klass: "col-model" },
        ...DATA.metrics.map((m) => ({
          key: m.id,
          label: m.label,
          klass: m.id === state.metric ? "col-mean" : "col-num",
        })),
      ];
    }

    const best = {};
    cols.filter((c) => c.key !== "rank" && c.key !== "model").forEach((c) => {
      best[c.key] = Math.max(...rows.map((r) => valueOf(r, c.key)).filter((v) => v != null), -Infinity);
    });

    table.tHead.innerHTML = `<tr>${cols.map(th).join("")}</tr>`;
    table.tBodies[0].innerHTML = rows
      .map((r, i) => {
        const cells = cols
          .map((c) => {
            if (c.key === "rank") return `<td class="col-rank">${i + 1}</td>`;
            if (c.key === "model") {
              const sub = r.readout ? `${r.typeLabel} · ${r.readout}` : r.typeLabel;
              const star = r.highlight ? " ★" : "";
              return `<td class="col-model model-cell" style="--dot:${TYPE_COLOR[r.type]}"><i></i>${esc(r.model)}${star}<small>${esc(sub)}</small></td>`;
            }
            const v = valueOf(r, c.key);
            const isBest = v != null && v === best[c.key];
            return `<td class="${c.klass}${isBest ? " best" : ""}${c.klass === "col-mean" ? " score-cell" : ""}">${fmt(v)}</td>`;
          })
          .join("");
        return `<tr${r.highlight ? ' class="is-ours"' : ""}>${cells}</tr>`;
      })
      .join("");

    table.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (state.sortKey === key) state.sortDir *= -1;
        else {
          state.sortKey = key;
          state.sortDir = key === "model" || key === "class" ? 1 : -1;
        }
        if (key.startsWith("c:")) {
          state.category = key.slice(2);
          state.metric = "spearman";
          state.sortKey = "score";
        } else if (DATA.metrics.some((m) => m.id === key)) {
          state.metric = key;
          state.category = "overall";
          state.sortKey = "score";
        }
        render();
      });
    });
  };

  const renderCaption = (rows) => {
    if (state.dataset === "official") {
      document.getElementById("caption").textContent =
        `ProteinGym official substitutions · ${categoryLabel()} · ${rows.length} models`;
      return;
    }
    const ds = datasetOf();
    const view = { harness: "Harness", raw: "Raw", paired: "Raw vs harness" }[state.view];
    const extra = state.metric === "spearman" ? categoryLabel() : metricLabel();
    document.getElementById("caption").textContent =
      `${ds.label} · ${ds.assays} assays · ${view} · ${extra} · ${rows.length} models`;
  };

  const syncUrl = () => {
    const url = new URL(location.href);
    url.searchParams.set("dataset", state.dataset);
    url.searchParams.set("view", state.view);
    url.searchParams.set("metric", state.metric);
    url.searchParams.set("category", state.category);
    history.replaceState(null, "", url);
  };

  const render = () => {
    ensureState();
    renderControls();
    const rows = sortRows(currentRows());
    renderChart(rows);
    renderTable(rows);
    renderCaption(rows);
    syncUrl();
  };

  const readUrl = () => {
    const q = new URLSearchParams(location.search);
    if (q.get("dataset")) state.dataset = q.get("dataset");
    if (q.get("view")) state.view = q.get("view");
    if (q.get("metric")) state.metric = q.get("metric");
    if (q.get("category")) state.category = q.get("category");
  };

  const setNav = () => {
    const hash = location.hash || "#leaderboard";
    document.querySelectorAll(".topbar nav a[href^='#']").forEach((a) => {
      a.setAttribute("aria-current", a.getAttribute("href") === hash ? "page" : "false");
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    readUrl();
    ensureState();
    state.sortKey = "score";
    state.sortDir = -1;

    bindSeg(document.getElementById("datasetSeg"), (btn) => {
      state.dataset = btn.dataset.id;
      state.hiddenTypes.clear();
      state.category = "overall";
      state.metric = "spearman";
      state.view = state.dataset === "official" ? "official" : "harness";
      state.sortKey = "score";
      state.sortDir = -1;
      render();
    });
    bindSeg(document.getElementById("viewSeg"), (btn) => {
      state.view = btn.dataset.id;
      state.sortKey = state.view === "paired" ? "vrh" : "score";
      state.sortDir = -1;
      render();
    });
    bindSeg(document.getElementById("categorySeg"), (btn) => {
      state.category = btn.dataset.id;
      state.metric = "spearman";
      state.sortKey = "score";
      state.sortDir = -1;
      render();
    });
    document.getElementById("metric").addEventListener("change", (e) => {
      state.metric = e.target.value;
      if (state.metric !== "spearman") state.category = "overall";
      state.sortKey = "score";
      state.sortDir = -1;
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
    window.addEventListener("hashchange", setNav);
    setNav();
    render();
  });
})();
