(() => {
  'use strict';
  const cn = document.documentElement.lang === 'zh-CN';
  const t = (zh,en) => cn ? zh : en;
  const many = (root,s) => Array.from(root.querySelectorAll(s));
  const node = (tag, cls, value) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (value != null) n.textContent = value;
    return n;
  };
  const family = name => name.startsWith('VenusRAR') || name === 'VenusFactory2';
  function chart(fig) {
    const {plot,type,decimals,limit,start,order,focus,scales,lower,trend} = fig.dataset;
    const axes = scales ? scales.split(',').map(Number) : [];
    const lowerIsBetter = () => lower !== '' && Number(lower) === sort;
    const highlight = name => focus ? name.startsWith(focus) : family(name);
    const panels = many(fig,'.study-data');
    const cols = many(panels[0],'thead th').slice(1).map(n=>n.textContent);
    const datasets = panels.map(panel=>({
      ...panel.dataset, panel,
      rows: many(panel,'tbody tr').map(tr=>({
        tr, name:tr.cells[0].textContent,
        scores:many(tr,'td').map(c=> c.textContent === '—' ? null : Number(c.textContent))
      }))
    }));
    let index = Number(start), sort = Number(order), mode = 'chart', pinned = '';
    const single = type === 'single', paired = type === 'pair';
    const fmt = n => n == null ? '—' : n.toFixed(Number(decimals));
    const controls = node('div','chart-controls');
    const canvas = node('div','bar-board');
    canvas.setAttribute('role','group');
    canvas.setAttribute('aria-labelledby',fig.querySelector('h3').id);
    const key = node('div','chart-key');
    const readout = node('div','chart-readout');
    readout.setAttribute('aria-live','polite');
    fig.querySelector('h3').after(controls,key,canvas,readout);

    // Every displayed number comes from the same table as the no-script page.
    function choice(title, options, current, pick, compact=false) {
      const label = node('div','chart-control');
      label.append(node('span',null,title));
      if (compact) {
        const seg = node('div','seg');
        seg.setAttribute('role','group');
        seg.setAttribute('aria-label',title);
        options.forEach((v,i)=>{
          const b = node('button',null,v);
          b.type = 'button';
          b.setAttribute('aria-pressed',String(i===current));
          b.onclick = () => {
            many(seg,'button').forEach(item=>item.setAttribute('aria-pressed',String(b===item)));
            pick(i);
            draw();
          };
          seg.append(b);
        });
        label.append(seg);
      } else {
        const menu=node('select');
        menu.setAttribute('aria-label',title);
        options.forEach((v,i)=>menu.add(new Option(v,String(i))));
        menu.selectedIndex=current;
        menu.onchange = () => { pick(menu.selectedIndex); draw(); };
        label.append(menu);
      }
      controls.append(label);
    }
    if (paired) {
      const budgets = [...new Set(datasets.map(g=>g.label.split(' · ')[0]))];
      const measures = [...new Set(datasets.map(g=>g.label.split(' · ')[1]))];
      let budget=0, measure=0;
      function update() {
        index = datasets.findIndex(g=>g.label===budgets[budget]+' · '+measures[measure]);
      }
      choice(t('名单长度','List size'),budgets.map(b=>b.replace('N = ','')),0,i=>{budget=i;update();},true);
      choice(t('评测指标','Metric'),measures,0,i=>{measure=i;update();});
    } else if (panels.length>1) {
      choice(plot==='sizes'?t('统计方式','Units'):t('评测数据集','Dataset'),datasets.map(g=>g.label),index,i=>{index=i;},plot==='sizes');
    }
    if (single) choice(plot==='agent'?t('问题层级','Tier'):t('评测指标','Metric'),cols,sort,i=>{sort=i;},cols.length===3);
    choice(t('显示','View'),[t('图表','Chart'),t('数据表','Table')],0,i=>{mode=i?'table':'chart';},true);

    function inspect() {
      const group=datasets[index];
      const item=group.rows.find(r=>r.name===pinned);
      many(canvas,'button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.name===pinned)));
      if (!item) {
        readout.textContent = t('点选一行，切换指标时可继续对照这个模型。','Select a row to follow the same model across views.');
        return;
      }
      const scores = item.scores;
      let detail = cols.map((s,i)=>s+' '+fmt(scores[i])).join('  ·  ');
      if (paired) {
        const delta=scores[1]-scores[0];
        detail += t('  ·  变化 ','  ·  Change ')+(delta>0?'+':'')+fmt(delta)+t(' 个百分点',' pp');
      }
      readout.textContent=item.name+'  ·  '+detail;
    }

    // K is an ordered set of experimental conditions, not a continuous x-axis.
    function drawTrend(group) {
      const rows = group.rows.slice(0,Number(trend));
      const values = rows.map(r=>r.scores[sort]);
      const lo = Math.min(...values), hi = Math.max(...values);
      const range = hi-lo || 1;
      const w = Math.max(244, canvas.clientWidth), h = w<500 ? 200 : 244;
      const x = i => 24 + (w-48)*i/(rows.length-1);
      const y = v => 30 + (hi-v)/range*(h-84);
      const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('viewBox','0 0 '+w+' '+h);
      svg.setAttribute('width','100%');
      svg.setAttribute('role','img');
      svg.setAttribute('aria-label',cols[sort]+' · '+rows.map(r=>r.name+' '+fmt(r.scores[sort])).join(', '));
      function add(tag,attrs,text) {
        const el=document.createElementNS(svg.namespaceURI,tag);
        for (const [key,value] of Object.entries(attrs)) el.setAttribute(key,value);
        if (text!=null) el.textContent=text;
        svg.append(el);
      }
      add('polyline',{points:values.map((v,i)=>x(i)+','+y(v)).join(' '),stroke:'#376d98','stroke-width':2,fill:'none'});
      rows.forEach((r,i)=>{
        const color=highlight(r.name)?'#a35426':'#376d98';
        const size=w<500?10:12;
        const label={x:x(i),fill:color,'text-anchor':'middle','font-size':size};
        add('circle',{cx:x(i),cy:y(values[i]),r:highlight(r.name)?5:3.5,fill:color});
        add('text',{...label,y:h-21},r.name.slice(2));
        if(w>400 || i%2===0 || i===rows.length-1) {
          add('text',{...label,y:y(values[i])+(w<=400&&i===rows.length-1?19:-12)},String(values[i]));
        }
      });
      canvas.append(svg);
    }

    function draw() {
      const group=datasets[index];
      const tabular=mode==='table';
      for (const data of datasets) data.panel.hidden = !tabular || data!==group;
      canvas.hidden=readout.hidden=tabular;
      const rows=group.rows.slice();
      if (single) rows.sort((a,b)=>{
        const left=a.scores[sort], right=b.scores[sort];
        if (left==null || right==null) return Number(left==null)-Number(right==null);
        return lowerIsBetter() ? left-right : right-left;
      });
      for (const row of rows) {
        many(row.tr,'td').forEach((td,i)=>{
          td.textContent=fmt(row.scores[i]);
          td.classList.toggle('active-value',single && i===sort);
        });
        group.panel.querySelector('tbody').append(row.tr);
      }
      const reference = group.base ? Number(group.base) : null;
      const peak = Math.max(reference,...rows.flatMap(r=>r.scores));
      const step = peak <= 4 ? 1 : peak <= 20 ? 2 : 4;
      const maximum = axes[sort] || Number(limit) || Math.ceil(peak/step)*step;
      key.replaceChildren();
      let units = group.metric || group.label;
      if (plot==='agent') units=t('加权得分','Weighted score');
      if (paired) units+=' (%)';
      if (axes.length) units+=' · '+(lowerIsBetter()?t('越低越好','Lower is better'):t('越高越好','Higher is better'));
      key.append(node('strong',null,units));
      if (!single && !tabular) {
        cols.forEach((name,i)=>{
          if (rows.some(r=>r.scores[i]!=null)) key.append(node('span','marker series-'+i,name));
        });
      }
      if (reference!=null) key.append(node('span','reference',t('等权平均 ','Equal weights ')+fmt(reference)));
      if (tabular) return;
      canvas.replaceChildren();
      if (trend) drawTrend(group);
      const pct = n => n/maximum*100+'%';
      const axis=node('div','score-row axis');
      const ticks=node('div','ticks');
      for(let i=0;i<=4;i++) ticks.append(node('span',null,String(Number((maximum*i/4).toFixed(3)))));
      axis.append(node('span',null,t('模型','Model')),ticks,node('span',null,single?cols[sort]:t('得分','Value')));
      canvas.append(axis);
      for(const row of rows){
        const b=node('button','score-row');
        b.type='button';
        b.dataset.name=row.name;
        const full=row.scores.map((v,i)=>cols[i]+' '+fmt(v)).join(', ');
        b.setAttribute('aria-label',row.name+', '+full);
        b.append(node('span','row-name',row.name));
        const bars=node('span','bar-tracks'), values=node('span','bar-values');
        row.scores.forEach((value,i)=>{
          if (single && i!==sort) return;
          if (value==null) {
            if (single) values.append(node('span','series-3','—'));
            return;
          }
          const color = 'series-'+(single ? (highlight(row.name)?0:3) : i);
          const bar=node('span','value-bar '+color);
          bar.style.width=pct(value);
          bars.append(bar);
          values.append(node('span',color,fmt(value)));
        });
        if (reference!=null) {
          const rule=node('span','rule');
          rule.style.left=pct(reference);
          bars.append(rule);
        }
        b.append(bars,values);
        b.onclick=()=>{pinned=pinned===row.name?'':row.name;inspect();};
        canvas.append(b);
      }
      inspect();
    }
    draw();
    if (trend && typeof ResizeObserver==='function') {
      let width = canvas.clientWidth;
      new ResizeObserver(()=>{
        if (canvas.clientWidth && canvas.clientWidth!==width) {
          width=canvas.clientWidth;
          draw();
        }
      }).observe(canvas);
    }
  }
  many(document,'.study-chart').forEach(chart);
  const slider=document.getElementById('judge-rank');
  if (slider) {
    const show=()=>{
      const n=Number(slider.value), factor=13-n;
      const value=(factor/12*100).toFixed(1)+'%';
      document.getElementById('rank-result').textContent=t('第 '+n+' 名','Rank '+n)+'  ·  '+factor+'/12 = '+value;
      document.getElementById('rank-meter').style.width=value;
    };
    slider.oninput=show;
    slider.closest('.rank-demo').hidden=false;
    show();
  }
  const links=many(document,'.topbar nav a');
  const sections=links.map(link=>document.querySelector(link.hash));
  const header=document.querySelector('.topbar');
  function update(){
    let current=0;
    sections.forEach((s,i)=>{if (s.getBoundingClientRect().top <= header.offsetHeight+45) current=i;});
    if (window.scrollY+innerHeight>=document.documentElement.scrollHeight-3) current=links.length-1;
    links.forEach((link,i)=>link.setAttribute('aria-current',current===i?'page':'false'));
  }
  window.addEventListener('scroll',update,{passive:true});
  update();
})();
