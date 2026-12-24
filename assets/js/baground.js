(() => {
  'use strict';
  const zh = document.documentElement.lang.startsWith('zh');
  const text = (cn, en) => zh ? cn : en;
  const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const el = (tag, value, attrs = {}) => {
    const node = document.createElement(tag);
    if (value !== null) node.textContent = value;
    for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
    return node;
  };

  // Work from the server-rendered tables so that the figures and rankings always agree.
  const panels = all('.score-panel');
  const results = {};
  panels.forEach(panel => {
    results[panel.id.slice(6)] = all('tbody tr', panel).map(row => ({
      name: row.dataset.name, family: row.dataset.family,
      raw: all('.col-num', row).map(cell => cell.textContent)
    }));
  });
  const models = results.screen.map(m => ({...m, scores: m.raw.map(Number)}));
  // A bounded value gets an ordering key only. Keep its exact label on every chart.
  const orderValue = s => s === '<0.1' ? 0.05 : Number(s);

  function leaderboard() {
    const buttons = all('[data-board]');
    const pager = document.getElementById('pager');
    const limit = 10;
    const tabs = panels.map(panel => ({
      panel, rows: all('tbody tr', panel), fields: all('.sortable', panel),
      column: 0, descending: true, page: 1
    }));
    let active = tabs[0];
    const value = (row, index) => orderValue(row.cells[index + 2].textContent);
    function draw() {
      const {panel, rows, fields, column, descending, page} = active;
      const start = (page - 1) * limit;
      tabs.forEach(tab => { tab.panel.hidden = tab !== active; });
      buttons.forEach(b => b.setAttribute('aria-pressed', 'panel-' + b.dataset.board === panel.id));
      fields.forEach((field, i) => {
        field.setAttribute('aria-sort', i === column ? (descending ? 'descending' : 'ascending') : 'none');
        field.querySelector('.sort-mark').textContent = i === column ? (descending ? '↓' : '↑') : '↕';
      });
      const sorted = rows.slice().sort((a, b) => {
        const x = value(a, column), y = value(b, column);
        if (!isFinite(x) || !isFinite(y)) return Number(isFinite(y)) - Number(isFinite(x));
        return descending ? y - x : x - y;
      });
      let rank = 0;
      sorted.forEach((row, i) => {
        const v = value(row, column);
        if (!i || v !== value(sorted[i-1], column)) rank = i + 1;
        row.cells[0].textContent = isFinite(v) ? rank : '—';
        all('.col-num', row).forEach((cell, j) => cell.classList.toggle('score-cell', j === column));
        row.hidden = i < start || i >= start + limit;
        panel.querySelector('tbody').append(row);
      });
      pager.replaceChildren(el('span', (start+1) + '–' + Math.min(start+limit, rows.length) + ' / ' + rows.length, {class:'pager-status'}));
      const pages = Math.ceil(rows.length / limit);
      function pageButton(label, n, current) {
        const button = el('button', label, {type:'button'});
        button.disabled = n < 1 || n > pages;
        if (current) button.setAttribute('aria-current', 'page');
        button.onclick = () => {
          active.page = n;
          draw();
          pager.querySelector('[aria-current]').focus({preventScroll:true});
        };
        pager.append(button);
      }
      pageButton(text('上一页','Prev'), page-1);
      for (let i=1; i<=pages; i++) pageButton(i, i, i === page);
      pageButton(text('下一页','Next'), page+1);
      pager.hidden = pages <= 1;
    }
    tabs.forEach((tab,i) => {
      buttons[i].onclick = () => { active = tab; draw(); };
      tab.fields.forEach((field, j) => {
        const button = el('button', field.textContent, {type:'button'});
        button.append(el('span', null, {class:'sort-mark', 'aria-hidden':'true'}));
        button.onclick = () => {
          tab.descending = tab.column !== j || !tab.descending;
          tab.column = j;
          tab.page = 1;
          draw();
        };
        field.replaceChildren(button);
      });
    });
    document.querySelector('#leaderboard .controls').hidden = false;
    draw();
  }

  // Share explicit selections across charts. Hovering a point only previews it.
  let pinned = null;
  const inspectors = [];
  function pin(name) {
    pinned = pinned === name ? null : name;
    inspectors.forEach(update => update());
  }

  function screening() {
    const chart = document.querySelector('.figure-chart');
    const readout = document.querySelector('.figure-readout');
    const sizes = all('[data-k]');
    const families = all('#budget .type-chip');
    const select = el('select', null, {'aria-label':text('查看模型','Inspect model')});
    const ap = el('span', null), hits = el('span', null), baseline = el('span', null);
    readout.append(select, ap, hits, baseline);
    let k = 10, focus = 'Astra 6.3';
    const active = new Set(['llm','pfm']);
    const score = m => m.scores[k/10];
    function inspect(model) {
      focus = model.name;
      select.value = focus;
      ap.textContent = 'PR-AUC ' + model.scores[0].toFixed(1) + '%';
      hits.textContent = text('预计命中 ','Expected hits ') + score(model).toFixed(2);
      baseline.textContent = text('随机抽取 ','Random ') + (9*k/221).toFixed(2);
      all('.chart-point', chart).forEach(b => b.setAttribute('aria-pressed', b.dataset.name === focus));
      all('.point-label', chart).forEach(label => {
        label.style.visibility = label.textContent === focus ? 'hidden' : 'visible';
      });
    }
    inspectors.push(() => {
      const match = models.find(m => m.name === pinned && active.has(m.family));
      if (match) inspect(match);
    });
    select.onchange = () => {
      inspect(models.find(m => m.name === select.value));
      if (pinned !== focus) pin(focus);
    };
    chart.onpointerleave = () => {
      const match = models.find(m => m.name === pinned && active.has(m.family));
      if (match) inspect(match);
    };
    function plot() {
      const visible = models.filter(m => active.has(m.family));
      const w = Math.round(chart.clientWidth);
      if (!w) return;
      const h = w < 480 ? 308 : 380;
      const left = 36, right = w-18, bottom = h-40, top = 32;
      const llmOnly = !active.has('pfm');
      const ceiling = llmOnly ? {10:0.7,20:1.6,30:2.5}[k] : {10:2.5,20:6,30:8}[k];
      const xMax = llmOnly ? 8 : 30;
      const x = a => left + a/xMax * (right-left);
      const y = b => bottom - b/ceiling * (bottom-top);
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox', [0,0,w,h].join(' '));
      svg.setAttribute('aria-hidden','true');
      function mark(tag, attrs, value) {
        const element = document.createElementNS(svg.namespaceURI,tag);
        for (const [key,val] of Object.entries(attrs)) element.setAttribute(key,val);
        if (value != null) element.textContent = value;
        svg.append(element);
      }
      chart.replaceChildren(svg);
      document.querySelector('#chart-heading').textContent =
        text('前 ' + k + ' 名中的预期阳性数', 'Expected binders in the top ' + k);
      for (let tick=0; tick<=xMax; tick+=llmOnly ? 1 : 5) {
        mark('line',{x1:x(tick),x2:x(tick),y1:top,y2:bottom,class:'grid'});
        mark('text',{x:x(tick),y:bottom+17,'text-anchor':'middle'},tick);
      }
      const intervals = llmOnly ? {10:7,20:4,30:5}[k] : {10:5,20:6,30:4}[k];
      for (let tick=0; tick<=intervals; tick++) {
        const v = Math.round(tick*ceiling*10/intervals)/10;
        mark('line',{x1:left,x2:right,y1:y(v),y2:y(v),class:'grid'});
        mark('text',{x:left-9,y:y(v)+4,'text-anchor':'end'},v);
      }
      mark('text',{x:(left+right)/2,y:h-2,'text-anchor':'middle'},'PR-AUC (%)');
      const ref = y(9*k/221);
      mark('line',{x1:left,x2:right,y1:ref,y2:ref,class:'chance'});
      mark('text',{x:right-2,y:ref-6,'text-anchor':'end'},text('随机 ','Random ')+(9*k/221).toFixed(2));
      select.replaceChildren();
      const featured = ['Astra 6.3','Mol-1','Protenix','AlphaFold 3','Boltz-2'];
      if (llmOnly && w>560) featured.push('Fable 5.2','Kimi K3.1 Pro');
      if (llmOnly && k !== 10) featured.push('Doubao Seed 2.1 Pro');
      for (const m of visible) {
        const px=x(m.scores[0]), py=y(score(m));
        const label = m.name+', PR-AUC '+m.scores[0].toFixed(1)+'%, '+text('预计命中 ','expected hits ')+score(m).toFixed(2);
        select.append(el('option',m.name,{value:m.name}));
        const btn = el('button',null,{type:'button',class:'chart-point','data-name':m.name,'data-family':m.family,'aria-label':label});
        btn.style.left=px+'px';
        btn.style.top=py+'px';
        if (px<90) btn.dataset.position='left';
        else if (px>w-90) btn.dataset.position='right';
        btn.onfocus = btn.onpointerenter = () => inspect(m);
        btn.onclick = () => { inspect(m); pin(m.name); };
        chart.append(btn);
        if (featured.includes(m.name) && (w>560 || !['Fable 5.2','Boltz-2','Doubao Seed 2.1 Pro'].includes(m.name))) {
          const end = m.name === 'Mol-1' || (llmOnly && m.name === 'Astra 6.3');
          let dy = -11;
          if (w<=560 && m.name==='AlphaFold 3' && k===10) dy=19;
          mark('text',{x:px+(end?-4:4),y:py+dy,class:'point-label','text-anchor':end?'end':'start'},m.name);
        }
      }
      inspect(visible.find(m => m.name === pinned) || visible.find(m => m.name === focus) || visible[0]);
    }
    sizes.forEach(b => b.onclick = () => {
      k = Number(b.dataset.k);
      sizes.forEach(s => s.setAttribute('aria-pressed',s === b));
      plot();
    });
    families.forEach(b => b.onclick = () => {
      const f = b.dataset.family;
      if (active.has(f) && active.size>1) active.delete(f);
      else if (!active.has(f)) active.add(f);
      else families.forEach(button => active.add(button.dataset.family));
      families.forEach(button => button.setAttribute('aria-pressed',active.has(button.dataset.family)));
      plot();
    });
    all('#budget [hidden]').forEach(n => n.hidden = false);
    plot();
    let width = chart.clientWidth;
    new ResizeObserver(() => {
      if (width !== chart.clientWidth) { width = chart.clientWidth; plot(); }
    }).observe(chart);
  }

  // Column numbers refer to the score tables above. In paired plots the second
  // endpoint determines the row order. Domains stay fixed across family filters.
  const tasks = {
    patent: [
      ...[1,5,10].map((k,i) => ({
        id:'top'+k, tab:'Top '+k, cols:[i], max:[50,80,100][i],
        title:text(k === 1 ? '专利抗体排在第一名的比例' : '专利抗体进入前 '+k+' 名的比例','Patent antibody in the top '+k),
        ref:2*k, key:text('随机选择','Random picks'),
        note:text('每份名单包含 1 个专利抗体和 49 个干扰项。共 1,620 份名单，覆盖 25 个靶点。Top 1 要求专利抗体单独排第一。','Each of 1,620 lists across 25 targets contains one patent antibody and 49 decoys. Top 1 requires an outright win.')
      })),
      {id:'affinity', tab:text('亲和力','Affinity'), cols:[5], min:-0.12, max:0.12, ref:0,
        key:text('零相关','Zero correlation'), title:text('模型评分与实测亲和力的相关性','Correlation with measured affinity'),
        note:text('横轴是 Spearman 秩相关系数 ρ，完整范围为 −1 到 1。图中放大了零点附近的区间。495 条记录覆盖 97 个靶点。Grok 的分数恒定，无法计算相关系数。','Spearman’s ρ ranges from −1 to 1. The chart zooms in around zero for 495 measurements across 97 targets. Grok gave constant scores, so its correlation is undefined.')}
    ],
    retest: [
      {id:'labels', tab:text('准确率','Accuracy'), cols:[1,2], max:100, ref:62.6, key:text('复测全判阴性','Always negative on retest'),
        pair:[text('文献','Published'),text('复测','Retest')], title:text('按文献和复测结果分别计算的准确率','Accuracy against published and retest labels'),
        note:text('每条线连着同一款模型的两次得分。123 个预测完全相同，变化的只有对照答案。按复测准确率排列。','Each line connects two scores for the same 123 predictions. Only the labels change. Models are ordered by retest accuracy.')},
      {id:'five', tab:text('五选一','1 in 5'), cols:[3], max:40, ref:20, key:text('随机选择','Random pick'),
        title:text('从五个抗体中选对唯一阳性的比例','Picking the one confirmed binder out of five'),
        note:text('7 个阳性来自 3 个靶点。每个阳性都配了 4 个文献亲和力更强的复测阴性。各靶点等权。Gemini 的命中率低于 0.1%，论文未给出更精确的数值。','Seven binders from three equally weighted targets were each compared with four retest negatives with stronger published affinities. Gemini’s exact rate below 0.1% was not reported.')},
      {id:'ap', tab:text('靶点内 AP','Within-target AP'), cols:[0], max:80, ref:65.7, key:text('随机排序','Random order'),
        title:text('同一靶点下，阳性排得有多靠前？','How high did binders rank within each target?'),
        note:text('在 7 个同时有阳性和阴性的靶点上分别计算平均精度（AP），再取平均。全部打同分得到 53.8%，随机排序的期望值为 65.7%。','Average precision (AP) is averaged over seven targets with both outcomes. Tied scores yield 53.8%. A random order yields 65.7% in expectation.')}
    ],
    sequence: [
      {id:'antigen', tab:text('抗原识别','Antigen ID'), cols:[0], max:100,
        title:text('看抗原序列，能认出哪种蛋白？','Naming the protein from its sequence'),
        note:text('45 条抗原序列来自 40 种蛋白。模型自行写出名称，已登记的同义名也算正确。四项序列任务均取三种问法的平均值。','Models named 40 proteins from 45 antigen sequences. Registered synonyms counted as correct. Each sequence task averages three prompts.')},
      {id:'target', tab:text('推断靶点','Target ID'), cols:[1], max:16,
        title:text('只看抗体序列，能说出它的靶点吗？','Naming the target from the antibody alone'),
        note:text('给定 192 个专利抗体的重链和轻链序列，要求直接写出所对应的靶点。图中显示回答正确的比例。','Given the heavy and light chains of each of 192 patent antibodies, models named the reported target. The chart shows the fraction answered correctly.')},
      {id:'epitope', tab:text('表位','Epitope'), cols:[3,2], max:80,
        pair:[text('随机','Random'),text('模型','Model')], title:text('表位命中率与随机选择的比较','Epitope hits against a matched random baseline'),
        note:text('50 个抗原，至少猜中一个专利标注的位置就算命中。每次随机选取与模型报告数目相同的位置，因此每个模型的基线都不同。','On each of 50 antigens a single overlap with an annotated position counted as a hit. Each random baseline matches how many positions that model named in each response.')},
      {id:'residue', tab:'CDR-H3', cols:[4], max:50,
        title:text('预测 CDR-H3 中的下一个氨基酸','Predicting the next amino acid in CDR-H3'),
        note:text('共 56 个位置。模型只能看到待预测位置之前的重链序列，图中显示预测正确的比例。','For each of 56 positions the model saw the preceding heavy-chain sequence. The chart shows the fraction of residues predicted correctly.')}
    ],
    swap: [
      {id:'swap', tab:text('二选一','Pair wins'), cols:[4,3], min:40, max:100, ref:50, key:text('平局','Even odds'),
        pair:[text('替换后','Swapped'),text('原抗原','Original')], title:text('模型把专利抗体排在前面的比例','How often the patent antibody ranked higher'),
        note:text('固定 190 对抗体，只替换抗原。按原抗原胜率排列，平局计半分。横轴从 40% 开始。换抗原后的结果只能用来判断模型的偏好。','The 190 antibody pairs stay fixed. Models are ordered by their original win rate, with half credit for ties. The axis starts at 40%. After the swap, wins measure preference only.')},
      {id:'margin', tab:text('比较分差','Score margins'), cols:[6], max:80, ref:50, key:text('平局','Even odds'),
        title:text('用原抗原时，专利抗体的得分优势更大吗？','Was the patent antibody’s lead larger on the original antigen?'),
        note:text('每对抗体在原抗原上的分差更大得 1 分，相同得半分，更小得 0 分。45 个靶点等权，取三种问法的平均值。','A larger margin on the original antigen earns one point, a tie earns half and a smaller margin earns zero. Scores average three prompts and weight the 45 targets equally.')}
    ],
    classification: [
      {id:'pdl1', tab:'PD-L1', cols:[5], max:100, ref:100, key:text('全判阴性','Always negative'),
        title:text('PD-L1 盲测中正确判为阴性的比例','Correct negative calls on PD-L1'),
        note:text('105 个候选均为阴性。模型打 50 分表示无法判断，不计为答对。AlphaFold 3 的结果不全，图中标为横线。','All 105 candidates tested negative. An undecided score of 50 earns no credit. The dash indicates incomplete coverage for AlphaFold 3.')},
      {id:'il7ra', tab:'IL-7Rα', cols:[4], max:100, ref:95.9, key:text('全判阴性','Always negative'),
        title:text('IL-7Rα 盲测中的分类准确率','Classification accuracy on IL-7Rα'),
        note:text('221 个候选中有 212 个阴性。即使一个阳性也找不到，全判阴性的准确率仍然有 95.9%。前面的散点图展示排序表现。','Of 221 candidates, 212 tested negative. Calling every candidate negative achieves 95.9% accuracy while missing all nine binders. The earlier scatterplot shows ranking performance.')}
    ]
  };

  function comparisons() {
    const routes = new Map();
    all('[data-comparison]').forEach(figure => {
      const group = figure.dataset.comparison;
      const choices = tasks[group];
      const data = results[({swap:'patent', classification:'screen'})[group] || group];
      const mixed = group !== 'swap' && group !== 'sequence';
      const title = el('h3',null,{id:group+'-title'});
      const tools = el('div',null,{class:'plot-tools'});
      const tabs = el('div',null,{class:'seg',role:'group','aria-label':text('切换指标','Choose metric')});
      const info = el('div',null,{class:'plot-info'});
      const plot = el('div',null,{class:'rank-plot',role:'group','aria-labelledby':title.id});
      const summary = el('div',null,{class:'plot-readout','aria-live':'polite'});
      const note = el('figcaption',null,{class:'figure-note'});
      const back = el('a',text('全部任务 ↑','All tasks ↑'),{href:'#tasks'});
      const footer = el('div',null,{class:'plot-footer'});
      footer.append(summary,back);
      tools.append(tabs);
      figure.append(tools,title,info,plot,footer,note);
      let current = choices[0], rows = [];
      const active = new Set(['llm','pfm']);
      if (mixed) {
        const buttons = el('div',null,{class:'type-filters',role:'group','aria-label':text('模型类型','Model family')});
        for (const [family,label] of [['llm',text('大语言模型','LLMs')],['pfm',text('折叠模型','Folding models')]]) {
          const b = el('button',label,{type:'button',class:'type-chip','data-family':family,'aria-pressed':true});
          b.prepend(el('i',null));
          b.onclick = () => {
            if (!active.has(family)) active.add(family);
            else if (active.size > 1) active.delete(family);
            else { active.add('llm'); active.add('pfm'); }
            all('button',buttons).forEach(n => n.setAttribute('aria-pressed', active.has(n.dataset.family)));
            draw();
          };
          buttons.append(b);
        }
        tools.append(buttons);
      }
      function inspect() {
        all('.plot-row',plot).forEach(b => b.setAttribute('aria-pressed',b.dataset.name === pinned));
        const item = rows.find(r => r.name === pinned);
        if (!item) {
          summary.textContent = text('点选模型，在各图中标出它的位置。','Select a model to highlight it across charts.');
          return;
        }
        const {pair,ref,key} = current;
        let detail = item.name;
        if (Number.isFinite(item.score)) {
          const rank = 1 + rows.filter(r => r.score > item.score).length;
          detail += text(' · 第 '+rank+' 名',' · Rank '+rank);
          if (pair || ref != null) {
            const delta = item.score - (pair ? Number(item.values[0]) : ref);
            if (current.id !== 'affinity' && !item.values[0].startsWith('<')) {
              const base = pair ? pair[0] : key;
              detail += text(' · 相比'+base+' ',' · vs. '+base+' ') + (delta>0?'+':'') +
                delta.toFixed(1) + text(' 个百分点',' pp');
            }
          }
        } else detail += text(' · 无有效数值',' · Unavailable');
        summary.textContent = detail;
      }
      inspectors.push(inspect);
      function draw() {
        const {id,cols,pair,ref,key,min=0,max} = current;
        const percent = id !== 'affinity';
        const position = value => (value-min)/(max-min)*100+'%';
        const format = s => isFinite(Number(s)) && percent ? Number(s).toFixed(1)+'%' : s.startsWith('<') ? s+'%' : s;
        title.textContent = current.title;
        note.textContent = current.note;
        all('button',tabs).forEach(b => b.setAttribute('aria-pressed', b.id === id));
        info.replaceChildren();
        if (pair) {
          pair.forEach((label,i) => info.append(el('span',label,{class:i?'solid':'hollow'})));
        }
        if (ref != null) info.append(el('span',key+' '+ref+(percent?'%':''),{class:'reference'}));
        rows = data.filter(m => active.has(m.family) && (mixed || m.family === 'llm')).map(m => {
          const values = cols.map(i => m.raw[i]);
          return {...m, values, score:orderValue(values[values.length-1])};
        }).sort((a,b) => (isFinite(b.score)?b.score:-Infinity) - (isFinite(a.score)?a.score:-Infinity));
        plot.replaceChildren();
        plot.classList.toggle('paired',!!pair);
        const axis = el('div',null,{class:'plot-axis','aria-hidden':'true'});
        const ticks = el('span',null,{class:'plot-scale'});
        for (let i=0;i<=4;i++) {
          const value = min+(max-min)*i/4;
          ticks.append(el('span',String(+value.toFixed(2))+(percent?'%':'')));
        }
        axis.append(el('span',text('模型','Model')),ticks);
        if (pair) pair.forEach(label => axis.append(el('span',label)));
        else axis.append(el('span',percent ? '%' : 'ρ'));
        plot.append(axis);
        for (const item of rows) {
          const {name,family,values} = item;
          const row = el('button',null,{type:'button',class:'plot-row','data-name':name,'data-family':family,
            'aria-label':name+', '+values.map((v,i)=>(pair ? pair[i]+' ':'')+format(v)).join(', ')});
          const track = el('span',null,{class:'plot-track','aria-hidden':'true'});
          const model = el('span',name,{class:'plot-name'});
          row.append(model,track);
          if (ref != null) {
            const rule = el('i',null,{class:'plot-rule'});
            rule.style.left = position(ref);
            track.append(rule);
          }
          const nums = values.map(Number);
          if (nums.every(Number.isFinite)) {
            const start = pair ? nums[0] : 0, end = nums[nums.length-1];
            const mark = el('i',null,{class:pair?'plot-line':'plot-bar'});
            mark.style.left = position(Math.min(start,end));
            mark.style.width = Math.abs(end-start)/(max-min)*100+'%';
            track.append(mark);
            if (pair) {
              nums.forEach((v,i) => {
                const dot = el('i',null,{class:i?'plot-end':'plot-start'});
                dot.style.left = position(v);
                track.append(dot);
              });
            }
          }
          values.forEach(v => row.append(el('span',format(v).replace('%',''),{class:'plot-value'})));
          row.onclick = () => pin(name);
          plot.append(row);
        }
        inspect();
      }
      choices.forEach(choice => {
        const btn = el('button',choice.tab,{id:choice.id,type:'button'});
        const activate = () => { current = choice; draw(); };
        routes.set('#'+choice.id,activate);
        btn.onclick = () => {
          activate();
          history.replaceState(null,'','#'+choice.id);
        };
        tabs.append(btn);
      });
      figure.hidden = false;
      draw();
    });
    document.querySelector('.task-links').hidden = false;
    const visit = () => {
      const activate = routes.get(location.hash);
      if (activate) {
        activate();
        document.getElementById(location.hash.slice(1)).closest('figure').scrollIntoView({behavior:'instant'});
      }
    };
    window.addEventListener('hashchange',visit);
    if (routes.has(location.hash)) visit();
  }

  leaderboard();
  screening();
  comparisons();
  const links = all('.topbar nav a');
  const sections = links.map(link => document.querySelector(link.hash));
  function updateNav() {
    let index = 0;
    const header = document.querySelector('.topbar').offsetHeight;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= header + 50) index = i;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 4) index = links.length-1;
    links.forEach((link, i) => link.setAttribute('aria-current', i === index ? 'page' : 'false'));
  }
  window.addEventListener('scroll',updateNav,{passive:true});
  updateNav();
})();
