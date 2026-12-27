(() => {
  const DATA = window.VRH;
  if (!DATA) return;

  const zh = document.documentElement.lang === "zh-CN";
  const labelsZH = {
    "Overall": "总体",
    "Structure & MSA": "结构与进化",
    "Single sequence & Structure": "序列与结构",
    "Single sequence, Structure & Function annotations": "序列、结构与功能标注",
    "Single sequence": "单序列",
    "Structure": "结构",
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
    extended: false,
    compare: "",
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

  // Table 36 pairs 71 configurations. Tables 17–19 report a model
  // comparison; only the VenusREM2 ensemble has the paired rows of Table 18.
  const tr = (en, cn) => zh ? cn : en;
  const pgGroups = [
    {id: "function", label: tr("Function", "功能"), keys: ["activity","binding","expression","organismal","stability"]},
    {id: "taxon", label: tr("Taxon", "物种类群"), keys: ["human","other_eukaryote","prokaryote","virus"]},
    {id: "msa", label: tr("MSA depth", "MSA 深度"), keys: ["msa_low","msa_medium","msa_high"]},
    {id: "mutation", label: tr("Mutation depth", "突变深度"), keys: ["depth_1","depth_2","depth_3","depth_4","depth_5"]}
  ];
  const pgGroup = () => state.dataset === "proteingym" && state.metric === "spearman"
    ? pgGroups.find(g => g.keys.includes(state.category)) : null;
  const stratified = () => Boolean(pgGroup() && pgGroup().id !== "function");
  const pgModels = () => state.extended ? DATA.officialProteinGym.concat(DATA.pgExtra) : DATA.officialProteinGym;
  const pgBins = group => group.keys.map(id => {
    const label = datasetOf().boardCategories.find(c => c.id === id).label;
    const short = {msa_low:tr("Low","低"),msa_medium:tr("Medium","中"),msa_high:tr("High","高"),
      depth_1:"1",depth_2:"2",depth_3:"3",depth_4:"4",depth_5:"5+"};
    return {id, label:short[id] || local(label)};
  });
  const pgCategory = id => local(DATA.datasets[0].boardCategories.find(c => c.id === id).label);
  const pgSort = () => state.boardDataset === "proteingym" && pgGroup() ? state.category : "overall";

  function drawProfile() {
    const root = document.getElementById("figureChart");
    const group = pgGroup(), key = state.category, bins = pgBins(group);
    const entries = pgModels(), main = entries[0];
    const peers = entries.slice(1).sort((a,b) => b.scores[key] - a.scores[key]);
    const peer = peers.find(p => p.model === state.compare) || peers[0];
    const hasRaw = Object.hasOwn(DATA.pgEnsembleRaw, key);
    const rank = entries.filter(r => r.scores[key] > main.scores[key]).length + 1;
    const summary = hasRaw ? tr("Raw ","校正前 ")+fmt(DATA.pgEnsembleRaw[key])+
      " → "+fmt(main.scores[key])+" ("+fmtDelta(main.scores[key] - DATA.pgEnsembleRaw[key])+")"
      : tr("Spearman ","秩相关 ")+fmt(main.scores[key]);
    const ref = tr("Compare with", "对照模型");
    const detail = {
      taxon:tr("The four groups follow the ProteinGym taxon labels.", "按 ProteinGym 的四类来源生物分组。"),
      msa:tr("MSA depth is Neff/L. Low < 1, medium 1 to < 100, high ≥ 100.", "MSA 深度用 Neff/L 衡量。低档小于 1，中档从 1 到不足 100，高档为 100 及以上。"),
      mutation:tr("Depth counts substitutions in each variant. 5+ means at least five. Table 19 reports one score per model and bin.", "突变深度指每个变体的氨基酸替换数，5+ 表示至少五处。表 19 给出各模型在每组的得分。")
    };
    const paper = "https://arxiv.org/pdf/2609.34654v2#page=";
    const source = n => '<a href="'+paper+(n===17?28:29)+'" target="_blank" rel="noopener">'+tr("Table ", "表 ")+n+' ↗</a>';
    const sources = hasRaw ? source(17)+" · "+source(18) : source(19);
    const label = group.label + " · " + bins.find(b=>b.id===key).label;
    document.getElementById("figureTitle").textContent = "Spearman · " + label;
    const track = (row,cls) => '<span class="p23line '+cls+'"><i style="width:'+Math.max(0,row/.8*100)+'%"></i><b>'+fmt(row)+'</b></span>';
    const legend = (title,cls) => '<span class="'+cls+'"><i></i>'+esc(title)+'</span>';
    const rows = bins.map(bin => {
      const id=bin.id;
      const values = [bin.label, "VenusREM2 "+fmt(main.scores[id])];
      if (hasRaw) values.push(tr("Raw ","校正前 ")+fmt(DATA.pgEnsembleRaw[id]));
      values.push(peer.model+" "+fmt(peer.scores[id]));
      return '<button class="p23bin" type="button" data-bin="'+id+'" aria-pressed="'+(id===key)+
        '" aria-label="'+esc(values.join(", "))+'">'+
        '<strong>'+esc(bin.label)+'</strong><span class="p23tracks">'+
        track(main.scores[id],"p23venus")+(hasRaw?track(DATA.pgEnsembleRaw[id],"p23raw"):"")+
        track(peer.scores[id],"p23peer")+'</span></button>';
    }).join("");
    root.innerHTML =
      '<div class="p23summary" aria-live="polite"><strong>VenusREM2 · '+esc(summary)+'</strong><span>'+
      tr("Rank ","排名 ")+rank+' / '+entries.length+'</span></div>'+
      '<label class="p23compare">'+ref+'<select id="compareModel" aria-label="'+ref+'">'+
      '<option value="">'+tr("Best baseline in selected group","所选组的最高分对照")+'</option>'+
      peers.map(p=>'<option'+(p.model===state.compare?' selected':'')+' value="'+esc(p.model)+'">'+esc(p.model)+'</option>').join("")+
      '</select><span class="p23difference" aria-live="polite">'+
      esc(tr("VenusREM2 vs. ","VenusREM2 相比 ")+peer.model)+" · "+fmtDelta(main.scores[key]-peer.scores[key])+
      '</span></label><div class="p23legend">'+legend("VenusREM2","p23venus")+
      (hasRaw?legend(tr("Same ensemble · raw","同一集成模型 · 校正前"),"p23raw"):"")+
      legend(peer.model,"p23peer")+'</div><div class="p23list">'+rows+'</div>';
    root.querySelector("#compareModel").onchange = e => {
      state.compare=e.target.value;
      drawProfile();
      syncUrl();
      root.querySelector("#compareModel").focus({preventScroll:true});
    };
    root.querySelectorAll("[data-bin]").forEach(button => button.onclick = () => {
      selectCategory(button.dataset.bin);
      root.querySelector('[data-bin="'+state.category+'"]').focus({preventScroll:true});
    });
    document.getElementById("figureNote").innerHTML = esc(detail[group.id])+" "+
      tr("Select a row to rank the table below. ","点击任意一行，下方榜单将按该组得分排序。")+
      sources+' · '+
      '<a href="'+DATA.pgSource+'" target="_blank" rel="noopener">ProteinGym CSV ↗</a>';
  }

  function selectCategory(id) {
    state.category = id;
    state.metric = "spearman";
    state.page = 1;
    if (pgGroup()) state.boardDataset = "proteingym";
    render();
  }

  const datasetOf = () => DATA.datasets.find((d) => d.id === state.dataset) || DATA.datasets[0];
  const boardDatasetOf = () => DATA.datasets.find((d) => d.id === state.boardDataset) || DATA.datasets[0];
  const boardCategoriesOf = () => boardDatasetOf().boardCategories || boardDatasetOf().categories;
  const metricLabel = () => DATA.metrics.find((m) => m.id === state.metric)?.label || state.metric;
  const categoryLabel = () =>
    (datasetOf().boardCategories || datasetOf().categories).find((c) => c.id === state.category)?.label || state.category;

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
    const cats = datasetOf().boardCategories || datasetOf().categories;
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
    const rows = state.boardDataset === "proteingym" ? pgModels() : DATA.configs;
    return [...rows].sort((a, b) => {
      const av = tableScore(a, pgSort());
      const bv = tableScore(b, pgSort());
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
    const head = document.getElementById("categorySeg");
    const group = pgGroup();
    const pg = state.dataset === "proteingym";
    if (pg) {
      const options = [{id:"overall",label:"Overall"},...pgGroups.map(g=>({id:g.keys[0],label:g.label}))];
      renderSeg(head,options,group ? group.keys[0] : "overall");
    } else {
      renderSeg(head,datasetOf().categories,state.category);
    }
    const bins = document.getElementById("binControl");
    bins.hidden = !group;
    renderSeg(document.getElementById("binSeg"),group ? pgBins(group):[],state.category);
    document.getElementById("binLabel").textContent = group?.label || "";
    const profile = stratified();
    document.getElementById("typeFilters").closest(".control").hidden = profile;
    document.getElementById("scopeControl").hidden = !profile;
    const scope = [
      {id:"paper",label:tr("Paper · 24","论文 · 24")},
      {id:"all",label:tr("All · 98","全部 · 98")}
    ];
    for (const id of ["scopeSeg", "scopeBoard"]) renderSeg(document.getElementById(id),scope,state.extended ? "all":"paper");
    document.getElementById("scopeBoard").parentNode.hidden = state.boardDataset !== "proteingym";
    const intro = document.querySelector("#gains .board-intro");
    intro.textContent = profile
      ? tr("Compare VenusREM2 with a published model across groups. The default comparison uses the strongest baseline in the selected group. Switch to All for 74 more models from ProteinGym.",
        "默认与所选组里得分最高的对照模型比较。可以固定一个模型跨组查看，也可以选“全部”，再加入 ProteinGym 的 74 个模型。")
      : intro.dataset.original;
    document.querySelector("#gains .figure-card").setAttribute("aria-label", profile
      ? tr("ProteinGym scores by group","ProteinGym 分组得分") : tr("Raw versus harness scatter plot","校正前后得分散点图"));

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
    if (stratified()) return drawProfile();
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
    const cats = [...boardCategoriesOf()];
    const sortBy = pgSort();
    if (sortBy !== "overall") cats.unshift(cats.splice(cats.findIndex(c=>c.id===sortBy),1)[0]);
    const cols = [
      { key: "rank", label: "#", klass: "col-rank" },
      { key: "model", label: "Model", klass: "col-model" },
      ...cats.map((c) => ({
        key: c.id,
        label: c.label,
        klass: c.id === sortBy ? "col-mean" : "col-num",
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
            const klass = c.id === sortBy ? "col-mean" : "col-num";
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
    if (stratified()) {
      document.getElementById("caption").textContent = "ProteinGym · " + pgModels().length + tr(" models · "," 个模型 · ") +
        (state.extended ? tr("97 official entries + VenusREM2","官网 97 个模型与 VenusREM2")
          : tr("23 paper baselines + VenusREM2","论文中的 23 个对照模型与 VenusREM2"));
    }
    const boardDs = boardDatasetOf();
    const board = tableRows();
    const note =
      state.boardDataset === "proteingym"
        ? "ProteinGym leaderboard across all categories. VenusREM2 is the new model."
        : `${boardDs.label} original scores across all categories, compared with VenusREM2.`;
    document.getElementById("tableCaption").textContent = zh
      ? `${boardDs.label} · ${board.length} 个模型 · ${state.boardDataset === "proteingym" ? "各类别得分，星号标出 VenusREM2" : "比较原始得分与 VenusREM2"}`
      : note + " " + board.length + " models.";
    if (pgSort() !== "overall" || (state.extended && state.boardDataset==="proteingym")) {
      const text = tr(" models · ranked by "," 个模型 · 排序依据 ")+pgCategory(pgSort());
      document.getElementById("tableCaption").textContent = "ProteinGym · " + board.length + text;
    }
  };

  // Only carry chart state across languages, never unrelated query parameters.
  const language = document.querySelector(".topbar .language");
  const syncLanguage = () => {
    if (!language) return;
    const target = new URL(language.href);
    const args = new URLSearchParams(location.search);
    target.search = "";
    for (const key of ["style", "theme", "dataset", "board", "metric", "category", "page", "hide", "scope", "compare"]) {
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
    if (state.extended) url.searchParams.set("scope","all");
    else url.searchParams.delete("scope");
    if (stratified() && state.compare) url.searchParams.set("compare",state.compare);
    else url.searchParams.delete("compare");
    if (state.page > 1) url.searchParams.set("page", String(state.page));
    else url.searchParams.delete("page");
    if (state.hiddenTypes.size) url.searchParams.set("hide", [...state.hiddenTypes].join(","));
    else url.searchParams.delete("hide");
    try { history.replaceState(null, "", url); } catch { /* Some file previews disallow history changes. */ }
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
    const rows = stratified() ? [] : sortRows(currentRows());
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
    state.extended = q.get("scope")==="all";
    state.compare = pgModels().slice(1).find(r=>r.model===q.get("compare"))?.model || "";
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
    const intro = document.querySelector("#gains .board-intro");
    intro.dataset.original = intro.textContent;
    readUrl();
    ensureState();

    bindSeg(document.getElementById("datasetSeg"), (btn) => {
      state.dataset = btn.dataset.id;
      state.page = 1;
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
    for (const id of ["categorySeg","binSeg"]) {
      bindSeg(document.getElementById(id), btn => selectCategory(btn.dataset.id));
    }
    for (const id of ["scopeSeg","scopeBoard"]) {
      bindSeg(document.getElementById(id), btn => {
        state.extended = btn.dataset.id === "all";
        state.page = 1;
        if (!pgModels().some(row=>row.model===state.compare)) state.compare = "";
        render();
      });
    }
    bindSeg(document.getElementById("metricSeg"), (btn) => {
      state.metric = btn.dataset.id;
      state.page = 1;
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
          renderChart(stratified() ? [] : sortRows(currentRows()));
        }
      }).observe(box);
    }
    window.addEventListener("hashchange", setNav);
    setNav();
    render();
  });
})();
