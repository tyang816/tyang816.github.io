(() => {
  const DATA = window.VENUSX;
  if (!DATA) return;

  const zh = document.documentElement.lang === "zh-CN";
  const labelsZH = {
    "Model": "模型",
    "Ref": "来源",
    "Mean": "平均",
    "AUPR": "AUPR",
    "Prec.": "精确率",
    "Precision": "精确率",
    "Recall": "召回率",
    "Accuracy": "准确率",
    "Acc.": "准确率",
    "Cross": "跨家族",
    "Cross-family": "跨家族",
    "Mixed-family · MF50": "混合家族 · MF50",
    "Mixed-family · MP50": "混合家族 · MP50",
    "Fragment · F50": "片段 · F50",
    "Protein · P50": "蛋白质 · P50",
    "Mixed-family · MP70": "混合家族 · MP70",
    "Mixed-family · MP90": "混合家族 · MP90",
    "Sequence–structure": "序列与结构",
    "Sequence-only": "纯序列",
    "Structure-only": "纯结构",
    "Alignment": "比对",
    "Encoder–decoder": "编码器–解码器",
    "Aggregate": "汇总",
    "Detail": "单项",
    "Residue": "残基",
    "Fragment": "片段",
    "Pair": "配对",
    "Residue-level": "残基层面",
    "Fragment-level": "片段层面",
    "Pairwise": "配对",
    "Act": "活性位点",
    "BindI": "结合（InterPro）",
    "BindB": "结合（BioLiP）",
    "Evo": "保守位点",
    "Motif": "基序",
    "Dom": "结构域",
    "Epi": "表位",
  };
  const local = (value) => zh ? (labelsZH[value] ?? value) : value;

  const TYPE_COLOR = {
    sequence: "#3d7a78",
    seq_structure: "#9b5d2e",
    structure: "#9c5b4d",
    alignment: "#4e7492",
    seq_encdec: "#6b5b8a",
  };

  const MODEL_REF = {
    "ESM2 (t30)": "https://huggingface.co/facebook/esm2_t30_150M_UR50D",
    "ESM2 (t33)": "https://huggingface.co/facebook/esm2_t33_650M_UR50D",
    "ESM2 (t36)": "https://huggingface.co/facebook/esm2_t36_3B_UR50D",
    "ESM-1B": "https://huggingface.co/facebook/esm1b_t33_650M_UR50S",
    "ProtBert": "https://huggingface.co/Rostlab/prot_bert",
    "Ankh (Base)": "https://huggingface.co/ElnaggarLab/ankh-base",
    "Ankh (base)": "https://huggingface.co/ElnaggarLab/ankh-base",
    "SaProt (AF_35M)": "https://huggingface.co/westlake-repl/SaProt_35M_AF2",
    "SaProt (AF2_35M)": "https://huggingface.co/westlake-repl/SaProt_35M_AF2",
    "SaProt (AF_650M)": "https://huggingface.co/westlake-repl/SaProt_650M_AF2",
    "SaProt (PDB_650M)": "https://huggingface.co/westlake-repl/SaProt_650M_PDB",
    "ProtSSN (k20_h512)": "https://huggingface.co/ai4protein/ProtSSN",
    "GVP-GNN": "https://github.com/drorlab/gvp-pytorch",
    "ProtT5 (xl-uniref50)": "https://huggingface.co/Rostlab/prot_t5_xl_uniref50",
    "ProstT5": "https://huggingface.co/Rostlab/ProstT5",
    "TM-VEC": "https://github.com/tymor22/tm-vec",
    "ESM-IF": "https://github.com/facebookresearch/esm",
    "MIF-ST": "https://github.com/microsoft/protein-sequence-models",
    "Foldseek (3Di)": "https://github.com/steineggerlab/foldseek",
    "Foldseek (3Di-AA)": "https://github.com/steineggerlab/foldseek",
    "TM-align": "https://zhanggroup.org/TM-align/",
    BLAST: "https://blast.ncbi.nlm.nih.gov/Blast.cgi",
  };

  const SPLIT_ORDER = ["cross", "mf50", "mp50", "mp70", "mp90", "f50", "p50"];
  const TARGET_ORDER = ["act", "bindi", "bindb", "evo", "motif", "dom", "epi"];
  const TYPE_ORDER = ["sequence", "seq_encdec", "seq_structure", "structure", "alignment"];

  const state = {
    task: "residue",
    split: "cross",
    view: "aggregate",
    target: "act",
    metric: null,
    sortKey: "mean",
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

  const boardsOf = () =>
    DATA.boards.filter((b) => b.task === state.task && b.split === state.split);

  const currentBoard = () =>
    boardsOf().find((b) => b.target === state.target) || boardsOf()[0];

  const SHORT_SPLIT = {
    cross: "Cross",
    mf50: "MF50",
    mp50: "MP50",
    mp70: "MP70",
    mp90: "MP90",
    f50: "F50",
    p50: "P50",
  };

  const splitsFor = (task) => {
    const labels = new Map();
    DATA.boards.filter((b) => b.task === task).forEach((b) => labels.set(b.split, b.splitLabel));
    return SPLIT_ORDER.filter((id) => labels.has(id)).map((id) => ({
      id,
      label: SHORT_SPLIT[id] || labels.get(id),
      full: labels.get(id),
    }));
  };

  const targetsFor = () => {
    const boards = boardsOf();
    return TARGET_ORDER.filter((id) => boards.some((b) => b.target === id)).map((id) => {
      const b = boards.find((x) => x.target === id);
      return { id, label: b.targetLabel, source: b.source };
    });
  };

  const typesFor = () => {
    const seen = new Map();
    boardsOf().forEach((b) =>
      b.rows.forEach((r) => {
        if (!seen.has(r.type)) seen.set(r.type, r.typeLabel);
      })
    );
    return TYPE_ORDER.filter((id) => seen.has(id)).map((id) => ({ id, label: seen.get(id) }));
  };

  const fmt = (metric, value) => {
    if (value == null || !Number.isFinite(+value)) return "—";
    const n = +value;
    return metric === "AUC" || n >= 10 ? n.toFixed(1) : n.toFixed(3);
  };

  const HEAD = {
    mean: "Mean",
    AUPR: "AUPR",
    Precision: "Prec.",
    Recall: "Recall",
    "F1-Positive": "F1+",
    "Macro-F1": "Macro-F1",
    Accuracy: "Acc.",
    MCC: "MCC",
    AUC: "AUC",
  };
  const head = (key, fallback) => HEAD[key] || fallback || key;

  const primaryOf = (boards) => boards[0]?.primary || "AUPR";

  const metricOptions = () => {
    if (state.view === "aggregate") {
      const p = primaryOf(boardsOf());
      return [
        { id: "mean", label: zh ? `平均 ${local(p)}` : `Mean ${p}` },
        ...targetsFor().map((t) => ({ id: `t:${t.id}`, label: t.label })),
      ];
    }
    const b = currentBoard();
    return (b?.metrics || []).map((m) => ({ id: m, label: m }));
  };

  const ensureState = () => {
    if (!DATA.boards.some(b => b.task === state.task)) state.task = "residue";
    if (!["aggregate", "detail"].includes(state.view)) state.view = "aggregate";
    const splits = splitsFor(state.task);
    if (!splits.some((s) => s.id === state.split)) state.split = splits[0]?.id || "cross";
    const targets = targetsFor();
    if (!targets.some((t) => t.id === state.target)) state.target = targets[0]?.id || "act";
    const metrics = metricOptions();
    if (!metrics.some((m) => m.id === state.metric)) {
      state.metric = metrics[0]?.id || "mean";
    }
  };

  const aggregateRows = () => {
    const boards = boardsOf();
    const byModel = new Map();
    boards.forEach((b) => {
      b.rows.forEach((r) => {
        if (!byModel.has(r.model)) {
          byModel.set(r.model, {
            model: r.model,
            type: r.type,
            typeLabel: r.typeLabel,
            scores: {},
          });
        }
        byModel.get(r.model).scores[b.target] = r.scores[b.primary];
      });
    });
    return [...byModel.values()]
      .map((r) => {
        const vals = Object.values(r.scores).filter((v) => v != null);
        r.mean = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
        return r;
      })
      .filter((r) => !state.hiddenTypes.has(r.type));
  };

  const detailRows = () => {
    const b = currentBoard();
    return (b?.rows || []).filter((r) => !state.hiddenTypes.has(r.type));
  };

  const valueOf = (row, key) => {
    if (state.view === "aggregate") {
      if (key === "mean") return row.mean;
      if (key.startsWith("t:")) return row.scores[key.slice(2)];
      return null;
    }
    return row.scores[key];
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

  const renderSeg = (el, items, current, key) => {
    el.innerHTML = items
      .map(
        (item) =>
          `<button type="button" data-key="${esc(key)}" data-id="${esc(item.id)}" aria-pressed="${item.id === current}">${esc(local(item.label))}</button>`
      )
      .join("");
  };

  const renderControls = () => {
    ensureState();
    renderSeg(document.getElementById("taskSeg"), [
      { id: "residue", label: "Residue" },
      { id: "fragment", label: "Fragment" },
      { id: "pair", label: "Pair" },
    ], state.task, "task");
    renderSeg(document.getElementById("splitSeg"), splitsFor(state.task), state.split, "split");
    renderSeg(document.getElementById("viewSeg"), [
      { id: "aggregate", label: "Aggregate" },
      { id: "detail", label: "Detail" },
    ], state.view, "view");
    const targetWrap = document.getElementById("targetControl");
    targetWrap.hidden = state.view !== "detail";
    renderSeg(document.getElementById("targetSeg"), targetsFor(), state.target, "target");

    const metric = document.getElementById("metric");
    const options = metricOptions();
    metric.innerHTML = options.map((m) => `<option value="${esc(m.id)}">${esc(local(m.label))}</option>`).join("");
    metric.value = state.metric;

    const types = typesFor();
    document.getElementById("typeFilters").innerHTML = types
      .map((t) => {
        const on = !state.hiddenTypes.has(t.id);
        return `<button type="button" class="type-chip" data-type="${esc(t.id)}" aria-pressed="${on}" style="--chip:${TYPE_COLOR[t.id]}"><i></i>${esc(local(t.label))}</button>`;
      })
      .join("");
  };

  const sortHead = (key, label) => {
    const on = state.sortKey === key;
    const arrow = on ? (state.sortDir < 0 ? "↓" : "↑") : "";
    return `<button type="button" data-sort="${esc(key)}" ${on ? 'data-sorted="1"' : ""} aria-label="${zh ? "按此列排序" : "Sort by"} ${esc(local(label))}">${esc(local(label))}${arrow ? `<span class="sort-mark">${arrow}</span>` : ""}</button>`;
  };

  const renderChart = (rows, metricKey, metricLabel) => {
    const values = rows.map((r) => valueOf(r, metricKey)).filter((v) => v != null);
    const max = values.length ? Math.max(...values) : 1;
    const min = metricKey === "AUC" || (values[0] ?? 0) >= 10 ? 50 : 0;
    const span = Math.max(max - min, 0.001);
    const axisMax = metricKey === "AUC" || max >= 10 ? Math.ceil(max / 5) * 5 : Math.min(1, Math.ceil(max * 20) / 20);
    const isPct = metricKey === "AUC" || max >= 10;
    const ticks = isPct
      ? [50, 60, 70, 80, 90, 100].filter((t) => t <= axisMax + 0.01)
      : [min, (min + axisMax) / 2, axisMax];
    const axisLabel = (t) => (isPct ? String(Math.round(t)) : t.toFixed(2));

    const chartRows = rows.slice(0, 14);
    const body = chartRows
      .map((r) => {
        const v = valueOf(r, metricKey);
        const color = TYPE_COLOR[r.type] || "#7a736b";
        const pct = v == null ? 0 : ((v - min) / (axisMax - min || span)) * 100;
        return `<div class="figure-row">
          <div class="figure-label"><i style="--dot:${color}"></i><span>${esc(r.model)}</span></div>
          <div class="figure-track"><div class="figure-bar" style="width:${pct.toFixed(2)}%;background:${color}"></div></div>
          <div class="figure-value">${fmt(metricLabel, v)}</div>
        </div>`;
      })
      .join("");
    const axis = ticks
      .map((t, i) => {
        const left = ((t - min) / (axisMax - min || 1)) * 100;
        const edge = i === 0 ? " is-first" : "";
        const last = i === ticks.length - 1 ? " is-last" : "";
        return `<span class="${(edge + last).trim()}" style="left:${left.toFixed(2)}%">${axisLabel(t)}</span>`;
      })
      .join("");

    document.getElementById("figureTitle").textContent =
      state.view === "aggregate"
        ? (zh ? `${local(metricLabel)} · ${targetsFor().length} 个目标` : `${metricLabel} across ${targetsFor().length} targets`)
        : `${local(currentBoard().targetLabel)} · ${local(metricLabel)}`;
    document.getElementById("figureChart").innerHTML =
      `${body}<div class="figure-axis-row"><div class="figure-label" aria-hidden="true"></div><div class="figure-axis">${axis}</div><div class="figure-value" aria-hidden="true"></div></div>`;
    document.getElementById("figureNote").textContent =
      zh ? (rows.length > 14 ? `共 ${rows.length} 个模型，图中显示当前排序的前 14 个。` : "分数越高越好，颜色表示模型类型。") :
      rows.length > 14 ? `Showing the top 14 of ${rows.length} models on the current sort.` : "Higher is better. Color encodes model modality.";
  };

  const renderTable = (rows) => {
    const table = document.getElementById("board");
    const th = (c) => {
      const klass = c.klass;
      const label = c.key === "rank" || c.key === "ref" ? esc(local(c.label)) : sortHead(c.key, c.label);
      return `<th class="sortable ${klass}" scope="col">${label}</th>`;
    };
    if (state.view === "aggregate") {
      const targets = targetsFor();
      const p = primaryOf(boardsOf());
      const cols = [
        { key: "rank", label: "#", klass: "col-rank" },
        { key: "model", label: "Model", klass: "col-model" },
        { key: "mean", label: head("mean"), num: true, klass: "col-mean" },
        ...targets.map((t) => ({ key: `t:${t.id}`, label: t.label, num: true, klass: "col-num" })),
        { key: "ref", label: "Ref", klass: "col-ref" },
      ];
      const best = {};
      cols.filter((c) => c.num).forEach((c) => {
        best[c.key] = Math.max(...rows.map((r) => valueOf(r, c.key)).filter((v) => v != null), -Infinity);
      });
      table.tHead.innerHTML = `<tr>${cols.map(th).join("")}</tr>`;
      table.tBodies[0].innerHTML = rows
        .map((r, i) => {
          const cells = cols
            .map((c) => {
              if (c.key === "rank") return `<td class="col-rank">${i + 1}</td>`;
              if (c.key === "model") {
                return `<td class="col-model model-cell" style="--dot:${TYPE_COLOR[r.type]}"><i></i>${esc(r.model)}<small>${esc(local(r.typeLabel))}</small></td>`;
              }
              if (c.key === "ref") {
                const href = MODEL_REF[r.model];
                return `<td class="col-ref">${href ? `<a class="source-link" href="${esc(href)}" target="_blank" rel="noopener">↗</a>` : "—"}</td>`;
              }
              const v = valueOf(r, c.key);
              const isBest = v != null && v === best[c.key];
              return `<td class="${c.klass}${isBest ? " best" : ""}${c.key === "mean" ? " score-cell" : ""}">${fmt(p, v)}</td>`;
            })
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
    } else {
      const b = currentBoard();
      const metrics = b.metrics;
      const cols = [
        { key: "rank", label: "#", klass: "col-rank" },
        { key: "model", label: "Model", klass: "col-model" },
        ...metrics.map((m) => ({ key: m, label: head(m), num: true, klass: m === b.primary ? "col-mean" : "col-num" })),
        { key: "ref", label: "Ref", klass: "col-ref" },
      ];
      const best = {};
      metrics.forEach((m) => {
        best[m] = Math.max(...rows.map((r) => r.scores[m]).filter((v) => v != null), -Infinity);
      });
      table.tHead.innerHTML = `<tr>${cols.map(th).join("")}</tr>`;
      table.tBodies[0].innerHTML = rows
        .map((r, i) => {
          const cells = cols
            .map((c) => {
              if (c.key === "rank") return `<td class="col-rank">${i + 1}</td>`;
              if (c.key === "model") {
                return `<td class="col-model model-cell" style="--dot:${TYPE_COLOR[r.type]}"><i></i>${esc(r.model)}<small>${esc(local(r.typeLabel))}</small></td>`;
              }
              if (c.key === "ref") {
                const href = MODEL_REF[r.model];
                return `<td class="col-ref">${href ? `<a class="source-link" href="${esc(href)}" target="_blank" rel="noopener">↗</a>` : "—"}</td>`;
              }
              const v = r.scores[c.key];
              const isBest = v != null && v === best[c.key];
              return `<td class="${c.klass}${isBest ? " best" : ""}${c.key === b.primary ? " score-cell" : ""}">${fmt(c.key, v)}</td>`;
            })
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
    }

    table.querySelectorAll("[data-sort]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.sort;
        if (state.sortKey === key) state.sortDir *= -1;
        else {
          state.sortKey = key;
          state.sortDir = key === "model" || key === "class" ? 1 : -1;
        }
        if (key !== "model" && key !== "class") state.metric = key;
        render();
      });
    });
  };

  const renderCaption = (rows) => {
    const split = splitsFor(state.task).find((s) => s.id === state.split)?.full || state.split;
    const task = { residue: "Residue-level", fragment: "Fragment-level", pair: "Pairwise" }[state.task];
    const extra =
      state.view === "detail"
        ? `${local(currentBoard().targetLabel)} (${currentBoard().source})`
        : (zh ? `${targetsFor().length} 个目标` : `${targetsFor().length} targets`);
    document.getElementById("caption").textContent =
      zh ? `${local(task)} · ${local(split)} · ${extra} · ${rows.length} 个模型` : `${task} · ${split} · ${extra} · ${rows.length} models`;
  };

  // Only carry chart state across languages, never unrelated query parameters.
  const language = document.querySelector(".topbar .language");
  const syncLanguage = () => {
    if (!language) return;
    const target = new URL(language.href);
    const args = new URLSearchParams(location.search);
    target.search = "";
    for (const key of ["style", "theme", "task", "split", "view", "target", "metric", "sort", "dir", "hide"]) {
      if (args.has(key)) target.searchParams.set(key, args.get(key));
    }
    target.hash = location.hash;
    language.href = target.href;
  };
  window.addEventListener("hashchange", syncLanguage);

  const syncUrl = () => {
    const url = new URL(location.href);
    url.searchParams.set("task", state.task);
    url.searchParams.set("split", state.split);
    url.searchParams.set("view", state.view);
    url.searchParams.set("target", state.target);
    url.searchParams.set("metric", state.metric);
    url.searchParams.set("sort", state.sortKey);
    url.searchParams.set("dir", state.sortDir > 0 ? "asc" : "desc");
    if (state.hiddenTypes.size) url.searchParams.set("hide", [...state.hiddenTypes].join(","));
    else url.searchParams.delete("hide");
    history.replaceState(null, "", url);
    syncLanguage();
  };

  const render = () => {
    ensureState();
    renderControls();
    const raw = state.view === "aggregate" ? aggregateRows() : detailRows();
    const sortKey = state.sortKey === "mean" || state.sortKey.startsWith("t:") || currentBoard()?.metrics?.includes(state.sortKey) || state.sortKey === "model" || state.sortKey === "class"
      ? state.sortKey
      : state.view === "aggregate"
        ? "mean"
        : currentBoard()?.primary || "AUPR";
    if (state.sortKey !== sortKey && !(state.sortKey === "model" || state.sortKey === "class")) {
      state.sortKey = state.metric || sortKey;
    }
    const rows = sortRows(raw);
    const metricKey = state.view === "aggregate"
      ? (state.metric || "mean")
      : (state.metric || currentBoard()?.primary || "AUPR");
    const metricLabel = state.view === "aggregate"
      ? (metricKey === "mean" ? (zh ? `平均 ${local(primaryOf(boardsOf()))}` : `Mean ${primaryOf(boardsOf())}`) : targetsFor().find((t) => `t:${t.id}` === metricKey)?.label || metricKey)
      : metricKey;
    renderChart(rows, metricKey, metricLabel);
    renderTable(rows);
    renderCaption(rows);
    syncUrl();
  };

  const readUrl = () => {
    const q = new URLSearchParams(location.search);
    state.hiddenTypes = new Set((q.get("hide") || "").split(",").filter(id => TYPE_ORDER.includes(id)));
    if (q.get("task")) state.task = q.get("task");
    if (q.get("split")) state.split = q.get("split");
    if (q.get("view")) state.view = q.get("view");
    if (q.get("target")) state.target = q.get("target");
    state.metric = q.get("metric");
    ensureState();
    state.sortKey = q.get("sort") === "model" ? "model" : state.metric;
    state.sortDir = q.get("dir") === "asc" ? 1 : -1;
  };

  const setNav = () => {
    const hash = location.hash || "#about";
    document.querySelectorAll(".topbar nav a[href^='#']").forEach((a) => {
      a.setAttribute("aria-current", a.getAttribute("href") === hash ? "page" : "false");
    });
  };

  document.addEventListener("DOMContentLoaded", () => {
    readUrl();

    bindSeg(document.getElementById("taskSeg"), (btn) => {
      state.task = btn.dataset.id;
      state.split = splitsFor(state.task)[0].id;
      state.target = targetsFor()[0]?.id;
      state.hiddenTypes.clear();
      state.metric = state.view === "aggregate" ? "mean" : currentBoard()?.primary;
      state.sortKey = state.metric;
      state.sortDir = -1;
      render();
    });
    bindSeg(document.getElementById("splitSeg"), (btn) => {
      state.split = btn.dataset.id;
      state.target = targetsFor()[0]?.id;
      state.metric = state.view === "aggregate" ? "mean" : currentBoard()?.primary;
      state.sortKey = state.metric;
      state.sortDir = -1;
      render();
    });
    bindSeg(document.getElementById("viewSeg"), (btn) => {
      state.view = btn.dataset.id;
      state.metric = state.view === "aggregate" ? "mean" : currentBoard()?.primary;
      state.sortKey = state.metric;
      state.sortDir = -1;
      render();
    });
    bindSeg(document.getElementById("targetSeg"), (btn) => {
      state.target = btn.dataset.id;
      state.metric = currentBoard()?.primary;
      state.sortKey = state.metric;
      state.sortDir = -1;
      render();
    });
    document.getElementById("metric").addEventListener("change", (e) => {
      state.metric = e.target.value;
      state.sortKey = state.metric;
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
