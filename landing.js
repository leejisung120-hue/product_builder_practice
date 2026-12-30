// The city simulator is loaded only when a visitor chooses a game view.
;(()=>{
 const doc=document.documentElement,byId=id=>document.getElementById(id)
 const offline=location.protocol==='file:'
 const more=byId('moreShare'),copy=byId('copyGame')
 if(more){
 const panel=byId('shareMore'),url=document.querySelector('link[rel=canonical]').href
 more.hidden=copy.hidden=false;panel.hidden=true
 more.onclick=()=>{
 panel.hidden=!panel.hidden
 more.setAttribute('aria-expanded',String(!panel.hidden))
 more.firstChild.nodeValue=panel.hidden?'더보기':'접기'
 }
 let timer
 copy.onclick=async()=>{
 try{
 await navigator.clipboard.writeText(url)
 const label=copy.querySelector('span')
 label.textContent='복사 완료';clearTimeout(timer)
 timer=setTimeout(()=>label.textContent='링크 복사',1800)
 }catch{window.prompt('게임 링크를 복사하세요',url)}
 }
 }
 let running=false,loading=null
 const load=src=>new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src=src;script.onload=resolve;script.onerror=reject;document.head.appendChild(script)
 })
 async function start(){
 const en=doc.lang==='en'
 const status=byId('loadState')
 status.hidden=false
 try{
 await load('city-runtime.js')
 await load(en?'game-en.js':'game.js')
 if(!window.resumeCity)throw Error('WebGL')
 status.hidden=true
 running=true
 if(doc.classList.contains('reading'))window.pauseCity()
 else showPage()
 }catch{
 status.textContent=en?'Game unavailable. Check your connection and graphics acceleration, then reload.':'게임을 열 수 없습니다. 연결과 그래픽 가속 설정을 확인하고 새로고침해 주세요.'
 }
 }
 function showPage(){
 const hash=location.hash
 const match=/^#play-(0|[1-9]\d?)-([01])$/.exec(hash)
 const tour=match&&Number(match[1])<JSON.parse(byId('todayCity').dataset.names).length&&
 (match[2]==='0'||['0','1','11'].includes(match[1]))?match:null
 const playing=hash==='#daily'||hash==='#play'||hash==='#comments'||!!tour||(!hash&&offline)
 doc.classList.toggle('reading',!playing)
 if(!playing){
 if(running)window.pauseCity()
 const dest=byId(hash.slice(1))
 if(dest&&byId('field').contains(dest)&&hash!=='#home')dest.scrollIntoView()
 else window.scrollTo(0,0)
 return
 }
 window.scrollTo(0,0)
 if(!running){loading??=start();return}
 if(tour)dailyRun.stop()
 window.resumeCity?.(tour?Number(tour[1]):null,tour?Number(tour[2]):0)
 dailyRun.enter(hash)
 }
 byId('fieldContact').onclick=()=>byId('contactOpen').click()
 window.addEventListener('hashchange',showPage)
 showPage()
})()
