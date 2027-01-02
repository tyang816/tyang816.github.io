const $=id=>document.getElementById(id)
const svg=id=>'<svg class="ic" aria-hidden="true"><use href="#ico-'+id+'"></use></svg>'
const content=pixelZh?[$('cn').innerHTML,$('site').innerHTML]:[$('site').innerHTML,$('cn').innerHTML], dlg=$('details')
$('cn').remove()
const params=new URLSearchParams(location.search)
let lang=Number(pixelZh),dark=params.get('theme')==='dark',frames=0
if(lang){$('site').innerHTML=content[1];document.documentElement.lang='zh-CN'}
function routeLinks(){
 document.querySelectorAll('a[data-route]').forEach(link=>{
  const search=new URLSearchParams()
  
  if(dark)search.set('theme','dark')
  if(link.dataset.labRoute)search.set('lab',link.dataset.labRoute)
  if(link.dataset.communityModel)search.set('model',link.dataset.communityModel)
  link.href=pixelPath(link.dataset.route,lang)+(search.size?'?'+search:'')
 })
}
const t=(en,zh)=>lang?zh:en
const title=(btn,label)=>{btn.setAttribute('aria-label',label);btn.title=label}
function theme(){
 document.documentElement.classList.toggle('dark',dark)
 routeLinks()
 $('theme').innerHTML=svg(dark?'sun':'moon')
 title($('theme'),dark?t('Light mode','浅色模式'):t('Dark mode','深色模式'))
}
function pop(id,openOriginal=false){
 const d=info[lang][id]
 const isPaper=Object.hasOwn(original,id)
 const cover=d.cover
 const name=d.svg.match(/<text [^>]+>([^<]+)/)[1]
 dlg.innerHTML='<div class="modalbar"><h2 id="detail-name">'+name+'</h2><button id="close">'+svg('close')+'</button></div><div class="tabs"><button id="mini" aria-pressed="true">'+t('Diagram','示意图')+'</button>'+(isPaper?'<button id="raw" aria-pressed="false">'+t('Original figure','论文原图')+'</button>':'')+'<button id="magnify" aria-pressed="false">'+svg('expand')+' '+t('Zoom','放大')+'</button></div><div class="modalimg" id="mainfig"></div><p id="caption"></p><div class="modalbottom"><a target="_blank" rel="noopener" href="'+d.article+'">'+t('Read blog','阅读博客')+svg('out')+'</a>'+(isPaper?'<a target="_blank" rel="noopener" href="'+d.url+'">'+t('Full-resolution original','查看高清原图')+svg('out')+'</a>':'')+'</div>'
 function zoom(open){
  $('magnify').setAttribute('aria-pressed',open)
  $('magnify').innerHTML=svg('expand')+' '+(open?t('Fit','适应窗口'):t('Zoom','放大'))
  $('mainfig').classList.toggle('enlarged',open)
  $('mainfig').scrollTo(0,0)
 }
 $('magnify').onclick=()=>zoom(!$('mainfig').classList.contains('enlarged'))
 function show(raw){
  zoom(false)
  if(cover){
   $('mainfig').innerHTML=raw?d.svg:cover.replaceAll(/(bg|hr|vf)([01])(back|line|ball|dot)/g,'popup$1$2$3')
   $('coverBtn').setAttribute('aria-pressed',!raw)
   $('mini').setAttribute('aria-pressed',raw)
   $('caption').textContent=!raw&&id==='venusrem-harness'?t('Each line compares one model configuration before and after calibration, averaged across three benchmarks. The mean gain in Spearman correlation was 0.073.','每条线对应一种模型配置，表示三个基准上的平均 Spearman 秩相关系数在校正前后的变化。71 种配置平均提升了 0.073。'):d.caption
   return
  }
  $('mainfig').innerHTML=raw?'<img src="'+original[id]+'" alt="'+name+'">':d.svg
  $('mini').setAttribute('aria-pressed',!raw)
  if(isPaper)$('raw').setAttribute('aria-pressed',raw)
  $('caption').textContent=raw?d.name:d.caption
 }
 if(isPaper)$('raw').onclick=()=>show(true)
 else if(cover){
  const a=document.createElement('button')
  a.id='coverBtn';a.textContent=t('Overview','概览')
  $('mini').before(a);a.onclick=()=>show(false)
 }else $('mini').hidden=true
 $('mini').onclick=()=>show(Boolean(cover))
 title($('close'),t('Close','关闭'))
 $('close').onclick=()=>dlg.close()
 show(isPaper&&openOriginal);dlg.showModal();dlg.scrollTop=0
}

const icon=svg,mail="tanyang.august@gmail.com",ext=(a,b,c)=>'<a href="'+a+'" class="'+c+'" rel="noopener" target="_blank">'+b+'</a>'
let viewer=null,modelIndex=0,group='all',query=''
function contactBind(){
 const copy=$('copyEmail'),status=$('copyStatus')
 let reset
 copy.onclick=async()=>{
  clearTimeout(reset)
  try{
   await navigator.clipboard.writeText(mail)
   status.textContent=t('Email copied','已复制邮箱')
   copy.innerHTML=svg('check')
  }catch{
   status.textContent=mail
   const range=document.createRange()
   range.selectNodeContents(status);getSelection().removeAllRanges();getSelection().addRange(range)
  }
  reset=setTimeout(()=>{copy.innerHTML=svg('copy');status.textContent=''},3400)
 }
}

function areas(){
 return {
  all:{name:t('First and co-first author work','第一作者与共同第一作者论文'),title:t('All','全部'),intro:t('Each paper appears once here. Papers that span more than one topic also appear in each relevant tab.','这里按论文去重。跨方向的工作会同时出现在相关分类里。')},
  gnn:{name:t('Graph neural networks','图神经网络'),title:'GNN',intro:t('Two residues can be far apart in a sequence but touch in three dimensions. I use graphs to study what those contacts tell us.','序列上相隔很远的残基，在空间中却可能紧挨着。我用图神经网络研究这种邻近关系。')},
  plm:{name:t('Protein language models','蛋白质语言模型'),title:'PLM',intro:t('How does a protein model read a sequence? I study the effects of tokenization, structural information and fine-tuning.','蛋白质语言模型怎样读懂一条序列？我从分词、结构信息和微调三个角度研究这个问题。')},
  agent:{name:t('AI agents','AI 智能体'),title:'Agent',intro:t('I study how agents weigh conflicting evidence, use tools and carry a research question through to a result.','当模型和文献给出不同答案，智能体如何权衡证据、调用工具，最后得出有依据的结论？')},
  benchmark:{name:t('Benchmarks and evaluation','基准与模型评测'),title:'Benchmark',intro:t('From single residues to complete research projects, I test which tasks a model can handle and where its predictions break down.','从识别单个残基到完成一项研究，模型在哪些任务上可靠，又会在哪里出错？')}
 }
}
function research(key){
 const pane=$('research'),data=areas(),a=data[key]
 const priority={
  gnn:['protssn','protlgn','protloca','protsolm','prosst'],
  plm:['prosst','ses-adapter','venusrem','venusrem-harness','venusfactory','protsolm','protssn','venusvaccine','venusx','peta'],
  benchmark:['baground','venusx','venusfactory2','peta','venusrem-harness']
 }
 const inArea=k=>{
  const items=WORKS14.filter(w=>k==='all'||w.themes.includes(k))
  const rank=w=>{const n=priority[k].indexOf(w.key);return n<0?1000:n}
  return priority[k]?items.sort((x,y)=>rank(x)-rank(y)):items
 }
 const group=inArea(key)
 const count=group.filter(w=>w.credit==='lead').length
 const captions={gnn:'GNN',plm:'PLM',benchmark:'Benchmark',agent:'Agent',llm:'LLM'}
 const names={lead:t('First listed','第一署名'),shared:t('Co-first','共同一作')}
 const row=w=>{
  const tags=w.themes.map(k=>'<span class="workTopic" data-topic14="'+k+'">'+captions[k]+'</span>').join('')
  const name=key==='benchmark'&&w.key==='venusrem-harness'?'VenusREM-Harness':w.name[lang]
  const secondary=key==='benchmark'&&w.key==='venusfactory2'?' · VenusAgentEval':''
  const blog=w.blog?'<a class="wBlog" href="'+blogHref(w.blog)+'">'+t('Blog','博客')+svg('next')+'</a>':''
  const paper='<a class="wPaper" aria-label="'+safe12(w.title)+'" title="'+safe12(w.title)+'" href="'+w.article+'" target="_blank" rel="noopener noreferrer">'+t('Paper','论文')+svg('out')+'</a>'
  return '<li class="workItem" data-key="'+w.key+'"><div class="workMeta"><span>'+w.venue+' '+w.date.slice(0,4)+'</span><span class="credit14 '+w.credit+'">'+names[w.credit]+'</span>'+tags+'</div><div class="workLabel"><h3>'+name+secondary+'</h3><div class="actions14">'+blog+paper+'</div></div><div class="workSummary">'+w.summary[lang]+'</div></li>'
 }
 const nav=Object.entries(data).map(([id,item])=>'<button aria-pressed="'+(key===id)+'" data-area="'+id+'">'+item.title+'<small>'+inArea(id).length+'</small></button>').join('')
 const stats=count===group.length?t(count+' first-listed papers',count+' 篇第一署名'):t(count+' first listed · '+(group.length-count)+' co-first, listed later',count+' 篇第一署名 · '+(group.length-count)+' 篇非首位共同一作')
 const note=t('First listed includes shared first authors who appear first on the byline.','第一署名包含作者排序在第一位的共同一作。')
 pane.innerHTML='<div class="researchNav"><div role="group" aria-label="'+t("Filter by area","按研究方向筛选")+'">'+nav+'</div><button class="icon" id="researchClose" aria-label="'+t('Close','关闭')+'">'+svg('close')+'</button></div><div class="researchBody" tabindex="0"><div class="researchHead"><h2 id="researchHeading">'+a.name+'</h2><p>'+a.intro+'</p><div class="firstStats">'+stats+'</div></div><ul class="workLinks">'+group.map(row).join('')+'</ul><div class="workNote">'+note+'</div></div>'
 pane.querySelectorAll('[data-area]').forEach(b=>b.onclick=()=>research(b.dataset.area))
 $('researchClose').onclick=()=>pane.close()
 pane.onclick=e=>{if(e.target===pane)pane.close()}
 if(!pane.open)pane.showModal()
 pane.scrollTop=0;pane.querySelector('.researchBody').scrollTop=0
 pane.querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
function prepare(){

 document.querySelectorAll('[data-research-all]').forEach(b=>b.onclick=()=>research('all'))
 const group=document.querySelector('.skillMap')
 group.setAttribute('aria-label',t('Research areas','研究方向'))
 group.querySelectorAll('button').forEach(b=>{
  const k=b.dataset.skill
  title(b,b.querySelector('.skillTag').textContent+' · '+areas()[k].name)
  b.onclick=()=>research(k)
 })

}
function papers(){
 let visible=0
 document.querySelectorAll('.publicationSet').forEach(set=>{
  let count=0
  set.querySelectorAll('.paper-box').forEach(box=>{
   const matched=(group==='all'||group===set.id)&&(box.dataset.paper+' '+box.querySelector('.paper-box-text').textContent).toLowerCase().includes(query.toLowerCase().trim())
   box.hidden=!matched
   if(matched)count++
  })
  set.hidden=count===0
  visible+=count
 })
 $('noMatch').hidden=visible>0
 document.querySelectorAll('#groups button').forEach(button=>button.setAttribute('aria-pressed',group===button.dataset.group))
}
const sections=()=>[...document.querySelectorAll('main section[id]')]
function current(){
 const y=Math.max(document.querySelector('header').offsetHeight+38,innerHeight*.22)
 const candidates=sections().filter(s=>s.getBoundingClientRect().top<y)
 const last=candidates.at(-1)||$('home')
 if(last.parentElement.classList.contains('pair')&&last.offsetTop===candidates.at(-2)?.offsetTop){
  return (candidates.slice(-2).find(s=>location.hash==='#'+s.id)||candidates.at(-2)).id
 }
 return last.id
}
function paint(){
 frames=0
 let id=current()
 const links=[...document.querySelectorAll('#quick a')]
 const here=document.querySelector('#quick .here')
 const label=id==='home'?t('Homepage','首页'):links.find(a=>a.classList.contains('local')&&a.hash==='#'+id)?.textContent
 if(here.textContent!==label)here.textContent=label||''
 links.forEach(a=>{if(a.hash==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 const range=document.documentElement.scrollHeight-innerHeight
 $('progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,range)))+')'
}
let navDismissed=false
document.addEventListener('pointermove',event=>{
 if(navDismissed&&event.pointerType==='mouse'&&!event.target.closest('#quick'))navDismissed=false
},{capture:true,passive:true})
function drop(open){navDismissed=!open&&$('quick').matches(':hover');$('drop').hidden=!open;$('moreBtn').setAttribute('aria-expanded',open);$('moreBtn').innerHTML=svg(open?'close':'list')}
let selectedMode=location.hash.match(/^#community-(wet|dry)$/)?.[1]||'all'
const openedCases=new Set()
function bindCases(){
 const area=$('-community'),list=[...area.querySelectorAll('[data-case]')]
 const modes=[...area.querySelectorAll('[data-evidence-filter]')]
 function setMode(mode){
  selectedMode=mode
  for(const btn of modes)btn.setAttribute('aria-pressed',String(btn.dataset.evidenceFilter===mode))
  for(const group of area.querySelectorAll('[data-lab-group]'))group.hidden=mode!=='all'&&group.dataset.labGroup!==mode
  const n=list.filter(r=>mode==='all'||r.dataset.lab===mode).length
  area.querySelector('.srValidation').textContent=t('Showing '+n+' cases','显示 '+n+' 项')
  paint()
 }
 for(const btn of modes)btn.onclick=()=>setMode(btn.dataset.evidenceFilter)
 area.querySelectorAll('[data-show-case]').forEach(btn=>btn.onclick=()=>{
  const idx=COMMUNITY.findIndex(c=>c.id===btn.dataset.showCase)
  if(idx<0)return
  autoplay(false);showPicked(idx+4)
  $('home').scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
  $('modelName').focus({preventScroll:true})
 })
 for(const card of list){
  const details=card.querySelector('details'),key=card.dataset.case
  details.open=openedCases.has(key)
  details.ontoggle=()=>{if(card.isConnected){if(details.open)openedCases.add(key);else openedCases.delete(key);paint()}}
 }
 setMode(selectedMode)
}

function bind(){
 bindCases()
 document.querySelector('.reviewDuty').ontoggle=paint
 const meta=$('repoInfo')
 document.querySelectorAll('.openStats').forEach(b=>b.onclick=()=>meta.showModal())
 meta.querySelector('button').onclick=()=>meta.close()
 meta.onclick=e=>{if(e.target===meta)meta.close()}
 theme();contactBind();prepare();$('nav').querySelector('a').setAttribute('aria-current','page')
 title($('large'),t('3D structure viewer','三维结构查看器'))

 $('query').value=query
 $('query').oninput=()=>{query=$('query').value;papers()}
 $('groups').onclick=e=>{if(e.target.dataset.group){group=e.target.dataset.group;papers()}}
 $('theme').onclick=()=>{dark=!dark;theme()}

 const quick=$('quick')
 navDismissed=false
 let leaveTimer=0
 quick.onpointermove=e=>{
  if(e.pointerType!=='mouse')return
  clearTimeout(leaveTimer)
  if(!navDismissed&&$('drop').hidden)drop(true)
 }
 quick.onpointerleave=e=>{
  if(e.pointerType!=='mouse')return
  clearTimeout(leaveTimer)
  navDismissed=false
  leaveTimer=setTimeout(()=>{if(quick.isConnected&&!quick.matches(':hover')&&!quick.querySelector(':focus-visible'))drop(false)},180)
 }
 $('moreBtn').onclick=()=>{clearTimeout(leaveTimer);drop($('drop').hidden)}
 $('quick').onfocusout=e=>{if(e.relatedTarget&&!$('quick').contains(e.relatedTarget)&&!$('drop').hidden)drop(false)}
 $('language').onclick=event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
  event.preventDefault()
  const id=current(),offset=$(id).getBoundingClientRect().top,stage=$('sceneAnchor')
  const near=Array.from(document.querySelectorAll('.paper-box:not([hidden])')).find(b=>b.getBoundingClientRect().bottom>135&&b.getBoundingClientRect().top<160)
  const paperY=near?.getBoundingClientRect().top
  const reviewsOpen=document.querySelector('.reviewDuty').open
  lang=1-lang;pixelLanguage(lang)
  document.documentElement.lang=lang?'zh-CN':'en'
  $('site').innerHTML=content[lang]
  document.querySelector('.reviewDuty').open=reviewsOpen
  $('sceneAnchor').replaceWith(stage)

  bind();modelLabels();viewer?.resize()
  const newY=near?document.querySelector('[data-paper="'+near.dataset.paper+'"]').getBoundingClientRect().top-paperY:$(id).getBoundingClientRect().top-offset
  if(scrollY>40)scrollBy({top:newY,behavior:'instant'})
  $('language').focus({preventScroll:true});paint()
 }
 papers();paint()
}
addEventListener('scroll',()=>{if(!frames)frames=requestAnimationFrame(paint)},{passive:true})
addEventListener('hashchange',paint)
addEventListener('resize',paint)
document.addEventListener('click',e=>{
 const btn=e.target.closest('button[data-id]')
 if(btn)pop(btn.dataset.id,btn.hasAttribute('data-original'))
 if(e.target===dlg)dlg.close()
 const path=e.composedPath()
 if(!path.includes($('moreBtn'))&&!$('drop').hidden)drop(false)

})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if(!$('drop').hidden){drop(false);$('moreBtn').focus()}

 }
})
bind()

const reduced=matchMedia('(prefers-reduced-motion:reduce)')
let automatic=!reduced.matches,elapsed=0,visibleStage=true,swap=null,loop=0,clockTime=0,sceneTime=0

// Pixel effects are synchronized with the currently projected 3D mesh.
const pixelShow=(()=>{
 const canvas=$('pixelsFX'),ctx=canvas.getContext('2d')
 if(!ctx)return {paint(){},snapshot(){}}
 let w=0,h=0,paths=[],ticks=0
 const hash=i=>{let n=Math.sin(i*43.821)*38241.29;return n-Math.floor(n)}
 const paint=(time=0,phase=-1)=>{
  if(document.documentElement.dataset.layout==='minimal')return
  if(!canvas.parentElement.clientWidth)return
  const W=Math.round(canvas.parentElement.clientWidth/2.5),H=Math.round(canvas.parentElement.clientHeight/2.5)
  if(w!==W||h!==H){canvas.width=w=W;canvas.height=h=H}
  ctx.clearRect(0,0,w,h)
  const colors=[['#294bca','#16bdf4','#d5ffff'],['#5125b6','#a16efe','#ffe0ff'],['#006f85','#00d1b4','#ffffab'],['#712889','#ef65ae','#ffdc76']][modelIndex%4]
  const dot=(x,y,k,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),k,k)}
  const flash=(x,y,d,a)=>{dot(x,y,1,a);for(let i=1;i<d;i++){dot(x-i,y,1,a);dot(x+i,y,1,a);dot(x,y-i,1,a);dot(x,y+i,1,a)}}
  const t=time/1000,fx=phase>=0&&phase<1
  const cx=w*.498,cy=h*.919,r=Math.min(w*.45,h*.54)
  ctx.globalAlpha=.2
  ctx.fillStyle=colors[1]
  for(let dy=-Math.floor(r*.072);dy<=r*.072;dy++){
   const dx=Math.round(Math.sqrt(1-(dy/(r*.072))**2)*r*.61)
   ctx.fillRect(Math.round(cx)-dx,Math.round(cy)+dy,dx*2,1)
  }
  for(let j=0;j<3;j++){
   const width=r*(.58+j*.152)
   for(let i=0;i<275;i++){
    const a=i/275*Math.PI*2,bright=Math.sin(a*5-j*1.08+t*2.3)
    if(j===2&&bright<.05)continue
    ctx.globalAlpha=j===0?.24:bright>.75?.84:.55
    dot(cx+Math.cos(a)*width,cy+Math.sin(a)*width*.106,1,colors[j===1?0:1])
   }
  }
  ctx.globalAlpha=1
  for(let i=1;i<=20;i++){
   const a=i*2.4+t*.07,x=cx+Math.sin(a)*w*(.36+.13*hash(i)),y=h*.49+Math.cos(a)*h*(.31+.135*hash(i+8))
   const glow=Math.sin(t*2.5+i*5)
   if(glow<-.24)continue
   if(i%4===0)flash(x,y,glow>.62?4:2,colors[i%2])
   else if(i%5===0)flash(x,y,glow>.55?3:2,'#ffab21')
   else dot(x,y,glow>.85?2:1,colors[i%2])
  }
  if(!fx)return
  const out=phase<.36
  const d=out?phase/.36:(1-phase)/.64
  ctx.globalAlpha=Math.min(1,d*5,(1-d)*4)
  for(let i=0;i<paths.length;i++){
   const [x,y]=paths[i],f=hash(i+49),angle=Math.atan2(y-.52,x-.5)+(.5-f)*2+d*(out?1.2:-1.5)
   const spread=r*d*d*(.56+1.45*hash(i+7))
   const X=w*x+Math.cos(angle)*spread,Y=h*y+Math.sin(angle)*spread
   const c=i%11===0?'#ffb316':colors[i%3]
   if(i%31===0)flash(X,Y,4,c)
   else{dot(X,Y,i%4===0?2:1,c);if(i%7===0)dot(X-2*Math.cos(angle),Y-2*Math.sin(angle),1,colors[2])}
  }
  ctx.globalAlpha=1
 }
 new ResizeObserver(()=>paint(ticks)).observe(canvas.parentElement)
 return {paint(time=0,phase=-1){ticks=time;paint(time,phase)},snapshot(){paths=viewer?.sample()||[]}}
})()

const interval=4000,transitionMs=800
const showPicked=i=>choose(i)
const nextInTour=(i,step=1)=>TOUR[(TOUR.indexOf(i)+step+TOUR.length)%TOUR.length]
function extra(i=modelIndex){return COMMUNITY[i-4]}
function kind12(c){return c.kind==='computation'?t('Dry Lab','干实验'):c.kind==='patent'?t('Patent application','专利申请'):c.kind==='team report'?t('Team report','团队报告'):t('Wet Lab','湿实验')}
function safe12(str){const f=document.createElement('span');f.textContent=str;return f.innerHTML}

const results=()=>[
 ['8 / 10',t('φ29 variants showed higher activity','φ29 DNA 聚合酶变体活性提高'),'venusrem'],
 ['46.7%',t('Cas12i3 hit rate · 14 of 30 beat wild type','Cas12i3 阳性率 · 14/30 超过野生型'),'venusrar'],
 ['36.9×',t('sweet-receptor potency vs. wild type','甜味受体激活效力（相对野生型）'),'venusbrz'],
 ['>70%',t('beat wild type in each Ago group','两组 Ago 各自超过野生型活性的比例'),'cpdiffusion']
].concat(COMMUNITY.map(c=>[c.score[lang],c.measure[lang],c.id]))
function localHref(key){
 const options=new URLSearchParams()
 
 if(dark)options.set('theme','dark')
 return pixelPath(key,lang)+(options.size?'?'+options:'')
}
function blogHref(key){return pixelPath('blogs/'+key,lang)+(dark?'?theme=dark':'')}
function playLabel(){
 $('play').innerHTML=icon(automatic?'pause':'playback')
 $('play').setAttribute('aria-pressed',automatic)
 title($('play'),automatic?t('Pause slideshow','暂停轮播'):t('Play slideshow','开始轮播'))
}
function scoreLabels(){
 const [num,phrase,key]=results()[modelIndex]
 $('stage').dataset.project=key
 $('score').textContent=num
 $('outcome').textContent=phrase
 const ext=extra()
 $('stage').classList.toggle('communitySlide',!!ext)
 $('resultBlog').innerHTML=(ext?t('Source','原文'):t('Read blog','读博客'))+icon(ext?'out':'go')
 $('resultBlog').href=ext?ext.url:blogHref(key)
 if(!ext){$('resultBlog').removeAttribute('target');$('resultBlog').dataset.route='blogs/'+key+(lang?'.zh':'')}
 else{$('resultBlog').target='_blank';$('resultBlog').rel='noopener noreferrer';delete $('resultBlog').dataset.route}
 document.querySelectorAll('[data-slide]').forEach(btn=>{
   const i=+btn.dataset.slide;btn.classList.toggle('externalTick',i>3)
   btn.setAttribute('aria-pressed',i===modelIndex)
   title(btn,studyList()[i][1]+' · '+studyList()[i][0])
 })
 fill()
}
function fill(){
 document.querySelectorAll('[data-slide] i').forEach(seg=>{
  const i=+seg.parentElement.dataset.slide
  seg.style.transform='scaleX('+(i===modelIndex?Math.max(.035,elapsed/interval):0)+')'
 })
}
function studyList(){
 return [
  ['φ29','VenusREM','Bioinformatics 2025','https://doi.org/10.1093/bioinformatics/btaf189',t('Prospective study · Fig. 3c–e','前瞻性湿实验 · 图 3c–e'),t('φ29 DNAP reference','φ29 DNA 聚合酶参考结构'),
   'From high-throughput evaluation to wet-lab studies: advancing mutation effect prediction with a retrieval-enhanced model',t('Prospective engineering and wet-lab validation of φ29 DNA polymerase · Fig. 3c–e','φ29 DNA 聚合酶的前瞻性改造与湿实验验证 · 图 3c–e')],
  ['Cas12i3','VenusRAR','arXiv 2026','https://arxiv.org/pdf/2602.00197#page=8',t('Wet-lab study · Fig. 4','湿实验验证 · 图 4'),t('Cas12i family reference','Cas12i 家族参考'),
   'Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction',t('Cas12i3 wet-lab validation · Fig. 4','Cas12i3 湿实验验证 · 图 4')],
  ['Brazzein','VenusBRZ','JAFC 2026','https://doi.org/10.1021/acs.jafc.6c11441',t('Sweet protein design','巴西甜味蛋白设计'),t('Brazzein reference','Brazzein 参考结构'),
   'Deep Learning-Initiated Closed-Loop Engineering of Brazzein for Enhanced Sweet-Taste Receptor Activation',t('Brazzein design and sweet-taste receptor activation','巴西甜味蛋白设计与甜味受体激活')],
  ['Ago','CPDiffusion','Cell Discovery 2024','https://www.nature.com/articles/s41421-024-00728-2',t('Argonaute study','Argonaute 研究'),t('PfAgo reference','PfAgo 参考结构'),'A conditional protein diffusion model generates artificial programmable endonuclease sequences with enhanced activity',t('Experimental comparison of KmAgo and PfAgo designs','KmAgo 和 PfAgo 的实验评估')]
 ].concat(COMMUNITY.map(c=>[c.name[lang],c.project,c.venue+' '+c.year,c.url,'Community · '+kind12(c),c.reference[lang],c.title,c.measure[lang]]))
}
const studies=$('studies')
function openStudies(){
 studies.innerHTML='<div class="researchNav"><h2 id="studiesTitle">'+t('Proteins and papers','蛋白与论文')+'</h2><button class="icon" id="closeStudies">'+svg('close')+'</button></div><p>'+t('Select a protein to rotate its structure. Each source identifies the reference shown, including family members, reporters and AlphaFold predictions.','点击缩略图查看三维结构。每项都标注了展示对象和来源，包括家族参考、报告蛋白和 AlphaFold 预测结构。')+'</p>'+studyList().map(([name,project,venue,paper,context,ref,paperTitle,summary],i)=>{
  const pdb=POSES[i][0],result=results()[i],ext=extra(i)
  if(ext){
   const source='<a class="pdbSource" target="_blank" rel="noopener noreferrer" href="'+ext.structure+'">'+ref+' · '+ext.db+' '+pdb+svg('out')+'</a>'+(ext.figure?' <a class="pdbSource fig13" href="'+ext.figure+'" target="_blank" rel="noopener noreferrer">'+(ext.id==='hong'?t('Supplementary Fig. 20','补充图 20'):t('CytoTape monomer prediction · Fig. 1b','CytoTape 单体预测结构 · 图 1b'))+svg('out')+'</a>':'')
   return (i===4?'<h3 class="moreStudies">Community</h3>':'')+'<div class="studyItem"><button class="chooseStudy" data-study="'+i+'" aria-pressed="'+(i===modelIndex)+'"><img src="'+POSTERS[pdb]+'" alt=""><strong>'+name+'</strong></button><div><div class="studyMeta">'+project+' · '+venue+' · '+kind12(ext)+'</div><a class="paperTitle" target="_blank" rel="noopener noreferrer" href="'+paper+'">'+safe12(paperTitle)+' '+svg('out')+'</a><div class="studySummary">'+result[0]+' · '+result[1]+'</div>'+source+'</div></div>'
  }
  return '<div class="studyItem"><button class="chooseStudy" data-study="'+i+'" aria-pressed="'+(i===modelIndex)+'" aria-label="'+t('View','查看')+' '+name+'"><img alt="" src="'+POSTERS[pdb]+'"><strong>'+name+'</strong></button><div><div class="studyMeta">'+project+' · '+venue+'</div><a target="_blank" rel="noopener noreferrer" class="paperTitle" href="'+paper+'">'+paperTitle+' '+svg('out')+'</a><div class="studySummary">'+result[0]+' · '+result[1]+'</div><a class="read9" href="'+blogHref(result[2])+'">'+t("Read blog","读博客")+'</a> <a class="pdbSource" href="https://www.rcsb.org/structure/'+pdb+'" target="_blank" rel="noopener noreferrer">'+ref+' · PDB '+pdb+' '+svg('out')+'</a></div></div>'
 }).join('')
 title($('closeStudies'),t('Close','关闭'))
 $('closeStudies').onclick=()=>studies.close()
 studies.querySelectorAll('[data-study]').forEach(b=>b.onclick=()=>{choose(+b.dataset.study);studies.close()})
 studies.showModal();studies.scrollTop=0
}
studies.onclick=e=>{if(e.target===studies)studies.close()}
$('modelName').onclick=openStudies
function modelLabels(){
 const isLarge=$('large').open,id=POSES[modelIndex][0]
 const data=studyList()[modelIndex]
 const [name,project,venue,paper,context,ref]=data
 const entry=extra(),source=entry?.structure||'https://www.rcsb.org/structure/'+id,db=entry?.db||'PDB'
 $('studyLink').href=paper
 $('studyLink').innerHTML='<strong>'+project+'</strong><span> · '+venue+'</span>'+icon('out')
 title($('studyLink'),t('Open paper','打开论文')+' · '+data[6])
 $('studyContext').textContent=entry?.figure?'Community':context
 $('structureLink').href=source
 $('structureLink').innerHTML=ref+' <b>'+db+' '+id+'</b>'+icon('out')
 title($('structureLink'),ref+' · '+id)
 $('figure13').hidden=!entry?.figure
 if(entry?.figure){
  $('figure13').href=entry.figure
  $('figure13').textContent=entry.id==='hong'?t('Fig. S20','图 S20'):t('Fig. 1b','图 1b')
  title($('figure13'),entry.id==='hong'?t('Supplementary Fig. 20','补充图 20'):t('CytoTape monomer prediction','CytoTape 单体预测结构'))
 }
 $('modelName').innerHTML=name+icon('chevron')
 title($('modelName'),t('Choose a protein and see papers','切换蛋白与查看论文')+' · '+name)

 $('model').setAttribute('aria-label',ref+' · '+t('Drag or use the arrow keys to rotate','拖动或使用方向键旋转'));$('fallback').alt=ref+' · '+id
 title($('prevModel'),t('Previous structure','上一个结构'))
 title($('nextModel'),t('Next structure','下一个结构'))
 title($('restore'),t('Reset view','重置角度'))
 title($('zoomOut'),t('Zoom out','缩小'))
 title($('zoomIn'),t('Zoom in','放大'))
 title($('fullscreen'),isLarge?t('Close viewer','关闭查看器'):t('Expand viewer','放大查看'))
 $('fullscreen').innerHTML=icon(isLarge?'close':'expand')
 playLabel();scoreLabels()
}
function setModel(i){
 modelIndex=(i+POSES.length)%POSES.length
 const entry=POSES[modelIndex]
 $('fallback').src=POSTERS[entry[0]]
 if(viewer&&STRUCTURES[entry[0]])viewer.set(...entry)
 elapsed=0;modelLabels();pixelShow.paint()
}
function settle(){
 if(!swap)return
 const next=swap.index
 swap=null;setModel(next)
 $('stage').classList.remove('shifting')
 $('resultLine').getAnimations().forEach(a=>a.cancel())
}
function choose(i){
 const next=(i+POSES.length)%POSES.length
 if(reduced.matches||!viewer||document.hidden){
  swap=null;setModel(next);$('stage').classList.remove('shifting');return
 }
 if(swap)settle()
 if(next===modelIndex){elapsed=0;fill();return}
 pixelShow.snapshot()
 swap={index:next,start:performance.now(),changed:false}
 $('stage').classList.add('shifting')
 $('resultLine').animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-5px)'}],{duration:195,fill:'forwards'})
 wake()
}
function cycle(time){
 loop=0
 const dt=clockTime?Math.max(0,Math.min(200,time-clockTime)):0
 clockTime=time
 if(document.hidden||!(visibleStage||$('large').open)){clockTime=0;return}
 if(swap){
  const pos=Math.min(1,(time-swap.start)/transitionMs)
  if(pos<.36){
   const x=pos/.36
   viewer?.show(1.24-2.48*x,.0029*dt,.00051*dt)
  }else{
   if(!swap.changed){
    swap.changed=true;setModel(swap.index);pixelShow.snapshot()
    $('resultLine').getAnimations().forEach(a=>a.cancel())
    $('resultLine').animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:330,easing:'ease-out'})
   }
   const x=(pos-.36)/.64
   viewer?.show(-1.24+2.48*(1-Math.pow(1-x,1.6)),.0021*dt*(1-x),-.00028*dt*(1-x))
  }
  pixelShow.paint(time,pos)
  if(pos>=1){viewer?.show(2,0,0);swap=null;$('stage').classList.remove('shifting')}
 }else if(automatic&&!document.querySelector('dialog[open]:not(#large),#reelBar a:is(:hover,:focus-visible)')){
  elapsed=Math.min(interval,elapsed+dt);fill()
  if(viewer&&STRUCTURES[POSES[modelIndex][0]]&&!reduced.matches&&time-sceneTime>=32){
   viewer.change(.000165*Math.min(time-sceneTime,84),0);sceneTime=time;pixelShow.paint(time)
  }
  if(elapsed>=interval)choose(nextInTour(modelIndex))
 }
 if(automatic||swap)wake()
}
function wake(){if(!loop&&!document.hidden&&(visibleStage||$('large').open))loop=requestAnimationFrame(cycle)}
function autoplay(value){
 if(!value){settle();pixelShow.paint()}
 automatic=value;$('stage').classList.toggle('paused12',!automatic);playLabel();clockTime=0
 if(automatic)wake()
}
$('nextModel').onclick=()=>choose(nextInTour(swap?.index??modelIndex))
$('prevModel').onclick=()=>choose(nextInTour(swap?.index??modelIndex,-1))
document.querySelectorAll('[data-slide]').forEach(b=>b.onclick=()=>choose(+b.dataset.slide))
$('play').onclick=()=>autoplay(!automatic)
$('restore').onclick=()=>{autoplay(false);setModel(modelIndex)}
$('model').addEventListener('pointerdown',()=>autoplay(false),true)
$('model').addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))autoplay(false)},true)
reduced.addEventListener('change',()=>autoplay(!reduced.matches))
document.addEventListener('visibilitychange',()=>{clockTime=0;if(!document.hidden)wake()})
new IntersectionObserver(items=>{visibleStage=items.at(-1).isIntersecting;clockTime=0;if(visibleStage)wake()}).observe($('stage'))
$('zoomOut').onclick=()=>viewer?.zoom(-.12)
$('zoomIn').onclick=()=>viewer?.zoom(.12)
$('fullscreen').onclick=()=>{
 if($('large').open){$('large').close();return}
 $('large').append($('stage'));$('large').showModal();viewer?.resize();modelLabels();$('fullscreen').focus()
}
$('large').onclose=()=>{$('sceneAnchor').append($('stage'));viewer?.resize();modelLabels();$('fullscreen').focus({preventScroll:true})}
$('large').addEventListener('click',e=>{if(e.target===$('large'))$('large').close()})

try{viewer=createViewer($('model'),$('visual'),()=>{});setModel(0)}catch(e){viewer=null;console.warn('Using static views',e.message)}
$('stage').classList.add(viewer?'ready':'fallback')
$('model').addEventListener('webglcontextlost',()=>{$('stage').classList.replace('ready','fallback');viewer=null;settle()})

if(!viewer)setModel(0)
const requestedCase=COMMUNITY.findIndex(c=>c.id===params.get('case'))
if(requestedCase>=0){autoplay(false);setModel(requestedCase+4)}
const openedArea=params.get('area')
if(Object.hasOwn(areas(),openedArea))research(openedArea)
if(automatic)wake()
if(matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
 const stage=$('stage')
 stage.addEventListener('pointermove',e=>{
  if(e.buttons)return
  const box=stage.getBoundingClientRect()
  stage.style.setProperty('--shiftx',(((e.clientX-box.x)/box.width-.5)*20)+'px')
  stage.style.setProperty('--shifty',(((e.clientY-box.y)/box.height-.5)*14)+'px')
 })
 stage.addEventListener('pointerleave',()=>{stage.style.removeProperty('--shiftx');stage.style.removeProperty('--shifty')})
}

;document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]')
 if(!link||!link.getAttribute('href').match(/^\/(?:zh\/)?(?:blogs|notes)\/.+\//))return
 const u=new URL(link.href)
 if(document.documentElement.classList.contains('dark'))u.searchParams.set('theme','dark')
 else u.searchParams.delete('theme')
 link.href=u.href
},true)
