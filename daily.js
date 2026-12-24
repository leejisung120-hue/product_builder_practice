// Use one challenge day for both languages, including players outside Korea.
const dailyRun=(()=>{
 const el=id=>document.getElementById(id),en=document.documentElement.lang==='en'
 const t=(ko,english)=>en?english:ko
 const day=()=>Math.floor((Date.now()+32400000)/86400000)
 const storageKey='demolition.daily.v1'
 let record={},run=null,entry='',first=false,canSave=true
 try{record=JSON.parse(localStorage.getItem(storageKey))||{}}catch{canSave=false}
 function track(name,data={}){
 if(location.protocol!=='file:'&&typeof gtag==='function')gtag('event',name,{game_mode:entry||'home',...data})
 }
 function refresh(){
 const n=day(),best=record.day===n?record.best:null
 el('todayCity').textContent=names[n%names.length]
 el('todayBest').textContent=best!=null?t('오늘 최고 ','Best today ')+best.toFixed(2)+'%':t('첫 기록에 도전하세요','Set your first score')
 el('dailyLink').textContent=best!=null?t('기록 깨기  ↗','Beat my score  ↗'):t('무극으로 도전  ↗','Play as Mugeuk  ↗')
 }
 const names=JSON.parse(el('todayCity').dataset.names)
 const moves=[...document.querySelectorAll('#moves button')]
 function status(){
 const left=3-run.used
 el('roundCity').textContent=names[run.id]+'  ·  '+t('남은 공격 ','Moves left ')+left+'/3'
 el('roundTip').textContent=!run.used?t('화면 클릭 또는 H로 검은 태양 소환','Tap the city or press H to summon the eclipse'):
 left?t('방향을 바꾸고 아래 기술을 선택하세요','Turn and choose a move below'):t('잔해가 가라앉는 중…','Waiting for debris to settle…')
 for(const b of moves)b.disabled=!left||((b.dataset.action==='special')!==(!run.used))
 }
 function stop(){
 run=null;document.body.classList.remove('challenge')
 for(const b of moves)b.disabled=false
 if(el('recap').open)el('recap').close()
 }
 function start(){
 stop()
 const n=day(),id=n%names.length
 war=false;el('rules').value='free';city.value=String(id);reset();select(0)
 menu.value='18'
 pos.set(0,0,110);yaw=0
 enterBeast()
 run={id,day:n,used:0,settle:0,seen:false}
 document.body.classList.add('challenge')
 status()
 track('challenge_start',{city_id:id})
 }
 function accept(kind){
 if(!run)return true
 if(run.used>=3||(run.used===0)!==(kind==='special'))return false
 run.used++;status()
 return true
 }
 function step(dt){
 if(!run||run.finished||!drive||drive.action)return
 if(run.used&&!run.seen){run.seen=true;track('eclipse_complete',{city_id:run.id})}
 if(run.used!==3||(run.settle+=dt)<1.4)return
 run.finished=true;const {id,day:n}=run
 const result=Number(document.querySelector('progress').value)
 const same=record.day===n,old=same?record.best:0
 record={day:n,best:Math.max(old,result),streak:same?record.streak:record.day===n-1?record.streak+1:1}
 try{localStorage.setItem(storageKey,JSON.stringify(record))}catch{canSave=false}
 refresh()
 el('roundTitle').textContent=names[id]+' · '+(result>old&&same?t('신기록','New best'):t('도전 완료','Challenge complete'))
 el('roundScore').textContent=result.toFixed(2)+'%'
 el('roundBest').textContent=t('오늘 최고 ','Best today ')+record.best.toFixed(2)+'%　·　'+record.streak+t('일 연속',' day streak')
 el('nextCity').textContent=canSave?t('내일의 도시 · ','Tomorrow · ')+names[(n+1)%names.length]:t('이 브라우저에서 기록을 저장할 수 없어요.','Storage unavailable in this browser.')
 el('copyNote').textContent=''
 clearInput();el('recap').showModal()
 track('challenge_complete',{city_id:id,destruction_pct:result,streak_days:record.streak})
 }
 function enter(hash){
 entry=hash==='#daily'?'daily':hash.startsWith('#play-')?'tour':'free'
 first=false
 track('game_ready')
 if(entry==='daily')start()
 else if(run){stop();reset();select(0)}
 }
 function hit(){
 if(first||!entry||run&&!run.used)return
 first=true;track('first_destruction',{city_id:cityId})
 }
 el('retryDay').onclick=()=>{track('challenge_retry');start()}
 function leave(){
 stop();clearInput();history.replaceState(null,'','#play')
 entry='free';first=false
 }
 el('exitDay').onclick=el('keepPlaying').onclick=leave
 el('recap').oncancel=e=>{e.preventDefault();leave()}
 el('copyDay').onclick=async()=>{
 const url=location.protocol==='file:'?'https://product-builder-practice-5st.pages.dev/'+(en?'en':'')+'#daily':location.origin+location.pathname+'#daily'
 const msg=names[run.id]+' · '+el('roundScore').textContent+t(' 파괴! 무극으로 세 번 만에 내 기록을 넘을 수 있나요? ',' destroyed! Can you beat my three moves as Mugeuk? ')+url
 try{await navigator.clipboard.writeText(msg);el('copyNote').textContent=t('기록과 도전 링크를 복사했어요.','Score and challenge link copied.');track('challenge_link_copy')}
 catch{el('copyNote').textContent=msg}
 }
 el('field').addEventListener('click',e=>{
 const hash=e.target.closest('a')?.hash
 if(hash==='#daily'||hash?.startsWith('#play'))track('play_click',{game_mode:hash==='#daily'?'daily':hash==='#play'?'free':'tour'})
 })
 refresh()
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 setInterval(refresh,60000)
 return {enter,accept,step,hit,stop,start,get active(){return !!run},get opening(){return run?.used===0}}
})()
