(()=> {
const q=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const cn=document.documentElement.lang==='zh-CN'
const night=()=>document.documentElement.classList.contains('night')
const label=()=>{q('#night12').textContent=night()?'☀':'☾';q('#night12').setAttribute('aria-pressed',night())}
label()
if(q('[data-note-list]'))addEventListener('popstate',()=>{
 document.documentElement.classList.toggle('night',new URLSearchParams(location.search).get('theme')==='dark')
 label()
})
function carry(a){
 if(!a||a.hash&&a.getAttribute('href').startsWith('#')||!a.href||!a.href.startsWith('file:')&&a.origin!==location.origin)return
 const u=new URL(a.href)
 if(night())u.searchParams.set('theme','dark');else u.searchParams.delete('theme')
 a.href=u.href
}
document.addEventListener('click',e=>carry(e.target.closest('a')),true)
q('#night12').onclick=()=>{
 document.documentElement.classList.toggle('night');label()
 const u=new URL(location.href);if(night())u.searchParams.set('theme','dark');else u.searchParams.delete('theme')
 try{history.replaceState(null,'',u)}catch{}
}
if(q('.note12') && q('.jump12 nav')){
 const headings=all('.note12 h2[id],.note12 h3[id]')
 for(const h of headings){
  const a=document.createElement('a')
  a.textContent=h.textContent
  a.href='#'+h.id
  q('.jump12 nav').append(a)
 }
 q('.jump12').hidden=!headings.length
}
const links=all('.jump12 a'),nav=q('.jump12 nav')
let last=null,queued=false
const tick=()=>{
 queued=false
 const gap=document.documentElement.scrollHeight-innerHeight
 const percent=Math.min(100,Math.max(0,gap>0?scrollY*100/gap:100))
 q('.progress12 i').style.width=percent+'%';q('.readPercent').textContent=Math.round(percent)+'%'
 const here=links.filter(a=>{const h=document.getElementById(decodeURIComponent(a.hash.slice(1)));return h&&h.getBoundingClientRect().top<170}).at(-1)
 if(here!==last){
  last?.removeAttribute('data-here');last=here
  if(here){here.dataset.here='true';nav.scrollLeft=here.offsetLeft-nav.clientWidth/3}
 }
}
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(tick)}},{passive:true})
addEventListener('resize',tick);addEventListener('load',tick);tick()
const z=q('#zoom12')
const zoomToggle=document.createElement('button')
zoomToggle.type='button'
zoomToggle.className='zoomToggle'
zoomToggle.hidden=true
z.append(zoomToggle)
function sizeLabel(){
 const large=z.classList.contains('fullSize')
 zoomToggle.textContent=large?(cn?'适应屏幕':'Fit image'):(cn?'原始大小':'Actual size')
 zoomToggle.setAttribute('aria-pressed',String(large))
}
z.onclick=e=>{
 if(z.classList.contains('originalZoom')&&(e.target===zoomToggle||e.target.tagName==='IMG')){
  const img=z.querySelector('img'),box=img.getBoundingClientRect()
  const x=e.target===img?(e.clientX-box.left)/box.width:.5
  const y=e.target===img?(e.clientY-box.top)/box.height:.5
  if(z.classList.toggle('fullSize')){
   z.scrollLeft=x*img.clientWidth-z.clientWidth/2
   z.scrollTop=y*img.clientHeight-z.clientHeight/2
  }
  sizeLabel()
 }else z.close()
}
z.addEventListener('close',()=>{
 z.classList.remove('originalZoom','fullSize')
 zoomToggle.hidden=true
})
all('a.seeOriginal').forEach(link=>link.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof z.showModal!=='function')return
 e.preventDefault()
 const img=z.querySelector('img')
 img.src=link.querySelector('img').src
 img.alt=link.querySelector('img').alt
 z.classList.add('originalZoom')
 zoomToggle.hidden=false
 sizeLabel()
 z.showModal()
}))
all('.plain img').forEach((img,i)=>{
 if(img.closest('a'))return
 const address=img.src
 const description=img.alt.trim()||(cn?'图 ':'Figure ')+(i+1)
 const show=()=>{
  if(!img.naturalWidth)return
  z.querySelector('img').src=address;z.querySelector('img').alt=description
  z.showModal()
 }
 const failed=()=>{
   if(!address.startsWith('http')||!img.isConnected)return
   const a=document.createElement('a')
   a.href=address;a.target='_blank';a.rel='noopener noreferrer';a.className='missing12'
   a.textContent=(cn?'在线查看原图':'View original figure')+' ↗  '+description.slice(0,88)
   img.replaceWith(a)
 }
 img.addEventListener('error',failed)
 if(img.complete&&!img.naturalWidth)failed()
 img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label',(cn?'放大':'Enlarge ')+description)
 img.onclick=show;img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();show()}}
})
window.MathJax={tex:{inlineMath:[['$','$'],['\\(','\\)']],displayMath:[['$$','$$'],['\\[','\\]']],processEscapes:true,processEnvironments:true},options:{skipHtmlTags:['script','noscript','style','textarea','pre']},svg:{fontCache:'local'}}
})();

// Independent metric panels. Button names and values come from the printed figure.
;document.querySelectorAll('.paperplot20').forEach((chart,figureIndex)=>{
  const panels=Array.from(chart.querySelectorAll('section[data-series]'))
  if(panels.length<2)return
  const rail=document.createElement('div')
  rail.className='rail20'
  rail.setAttribute('role','group')
  rail.setAttribute('aria-label',chart.querySelector('figcaption').textContent)
  function activate(i){
    panels.forEach((panel,j)=>{
      panel.hidden=i!==j
      rail.children[j].setAttribute('aria-pressed',String(i===j))
    })
  }
  panels.forEach((panel,i)=>{
    panel.id='paper-series-'+figureIndex+'-'+i
    panel.querySelector('h3').hidden=true
    panel.setAttribute('aria-label',panel.dataset.series)
    const button=document.createElement('button')
    button.type='button'
    button.textContent=panel.dataset.series
    button.setAttribute('aria-controls',panel.id)
    button.addEventListener('click',()=>activate(i))
    rail.append(button)
  })
  chart.insertBefore(rail,panels[0])
  activate(0)
})
