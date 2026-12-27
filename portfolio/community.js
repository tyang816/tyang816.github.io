'use strict'
const byId=id=>document.getElementById(id)
const root=byId('site'), templates=pixelZh?[byId('cn').innerHTML,root.innerHTML]:[root.innerHTML,byId('cn').innerHTML]
const q=new URLSearchParams(location.search)
const readOption=(name,values)=>values.includes(q.get(name))?q.get(name):'all'
let zh=pixelZh,dark=q.get('theme')==='dark'
let mode=readOption('lab',['wet','dry'])
let model=readOption('model',[...document.querySelectorAll('[data-use-filter]')].map(el=>el.dataset.useFilter))
let kind=readOption('kind',['quoted','rerun','analysis','wet']),terms=q.get('q')||''
const t=(a,b)=>zh?b:a
const opened=new Set()
let scopeOpen=false
function address(){
 const q=new URLSearchParams()
 if(document.documentElement.dataset.layout==='pixel')q.set('style','pixel')
 
 if(dark)q.set('theme','dark')
 if(mode!=='all')q.set('lab',mode)
 if(model!=='all')q.set('model',model)
 if(kind!=='all')q.set('kind',kind)
 if(terms)q.set('q',terms)
 try{history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash)}catch{}
}
function theme(){
 document.documentElement.classList.toggle('dark',dark)
 const themeLabel=dark?t('Light mode','浅色模式'):t('Dark mode','深色模式')
 byId('theme').title=themeLabel;byId('theme').setAttribute('aria-label',themeLabel)
 byId('theme').innerHTML='<svg class="ic" aria-hidden="true"><use href="#ico-'+(dark?'sun':'moon')+'"></use></svg>'
 for(const a of root.querySelectorAll('a[data-route],a[data-reel]')){
  const qs=new URLSearchParams()
  
  if(dark)qs.set('theme','dark')
  if(a.dataset.reel)qs.set('case',a.dataset.reel)
  a.href=pixelPath(a.dataset.route||'index',zh)+(qs.size?'?'+qs:'')
 }
}
const canonical=s=>s.normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-')
const both=new Map()
for(const doc of [root,byId('cn').content]){
 for(const el of doc.querySelectorAll('[data-case]')){
  const id=el.dataset.case
  both.set(id,canonical([both.get(id)||'',el.textContent,el.dataset.models,el.dataset.case].join(' ')))
 }
}
function init(){
 document.documentElement.lang=zh?'zh-CN':'en'
 root.innerHTML=templates[+zh]
 const all=sel=>Array.from(root.querySelectorAll(sel))
 const rows=all('[data-case]'),modes=all('[data-evidence-filter]'),keys=all('[data-use-filter]'),blocks=all('[data-lab-group]')
 const search=byId('searchCases'),menu=byId('kind17'),info=root.querySelector('.labScope')
 info.open=scopeOpen
 info.ontoggle=()=>{if(info.isConnected)scopeOpen=info.open}
 search.value=terms
 theme()
 for(const el of rows){
  const d=el.querySelector('details'),id=el.dataset.case
  d.open=opened.has(id)
  d.ontoggle=()=>{if(d.isConnected){if(d.open)opened.add(id);else opened.delete(id)}}
 }
 function filter(){
  const words=canonical(terms.trim()).split(/\s+/).filter(Boolean)
  const inGroup=row=>mode==='all'||row.dataset.lab===mode
  const eligible=rows.filter(row=>inGroup(row)&&(kind==='all'||row.dataset.kind===kind))
  const includesModel=(row,name)=>name==='all'||row.dataset.models.split(' ').includes(name)
  for(const btn of modes)btn.setAttribute('aria-pressed',String(btn.dataset.evidenceFilter===mode))
  if(!eligible.some(row=>includesModel(row,model)))model='all'
  menu.value=kind
  for(const option of menu.options)option.disabled=option.value!=='all'&&!rows.some(row=>inGroup(row)&&row.dataset.kind===option.value)
  for(const btn of keys){
   const code=btn.dataset.useFilter
   const n=eligible.filter(r=>includesModel(r,code)).length
   btn.hidden=!n
   btn.querySelector('span').textContent=n
   btn.setAttribute('aria-pressed',String(code===model))
  }
  let n=0
  for(const row of rows){
   const show=eligible.includes(row)&&includesModel(row,model)&&words.every(w=>both.get(row.dataset.case).includes(w))
   row.hidden=!show
   if(show)n++
  }
  for(const g of blocks){
   const count=g.querySelectorAll('[data-case]:not([hidden])').length
   g.querySelector('[data-lab-number]').textContent=count
   g.hidden=count===0
  }
  byId('matches17').textContent=t(n+' of '+rows.length+' cases', '显示 '+n+' / '+rows.length+' 项')
  byId('empty17').hidden=n>0
  address()
 }
 const reset=()=>{terms=search.value='';kind=model=mode='all';filter()}
 byId('clear17').onclick=reset;byId('empty17').querySelector('button').onclick=reset
 for(const btn of modes)btn.onclick=()=>{mode=btn.dataset.evidenceFilter;kind='all';filter()}
 for(const btn of keys)btn.onclick=()=>{model=btn.dataset.useFilter;filter()}
 menu.onchange=()=>{kind=menu.value;filter()}
 search.oninput=()=>{terms=search.value;filter()}
 byId('theme').onclick=()=>{dark=!dark;theme();address()}
 byId('language').onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
  event.preventDefault()
  const current=rows.find(el=>!el.hidden&&el.getBoundingClientRect().bottom>135)
  const offset=current?.getBoundingClientRect().top
  zh=!zh;pixelLanguage(zh);init()
  if(current&&offset<135)scrollBy({top:root.querySelector('[data-case="'+current.dataset.case+'"]').getBoundingClientRect().top-offset,behavior:'instant'})
  byId('language').focus({preventScroll:true})
 }
 if(mode!=='all'&&kind!=='all'&&!rows.some(row=>row.dataset.lab===mode&&row.dataset.kind===kind))kind='all'
 filter()
}
init()
