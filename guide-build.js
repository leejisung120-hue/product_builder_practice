const fs=require('fs')
const {attrs,dir:assets}=require('./web-images.cjs')
const base='https://product-builder-practice-5st.pages.dev/'
module.exports=function buildGuides(ui){
 const tracking=ui.slice(ui.indexOf('<script async'),ui.indexOf('<style>'))
 for(const en of [false,true]){
 const t=(ko,english)=>en?english:ko,lang=t('ko','en'),dir=t('guide','guide-en')
 const home='../'+t('index','en')+'.html',url=base+dir+'/'
 const title=t('도시 파괴 조작법과 괴수 소환 공략','City destruction controls and monster summoning guide')
 const desc=t('도시 파괴 조작법을 익히며 서울에서 건물 붕괴를 관찰하고 대구에서 괴수를 직접 조종한 뒤 뉴욕에서 군함에 탑승하세요. 마우스 조작부터 궁극기와 소환 취소까지 순서대로 안내합니다.','Learn city destruction controls in DEMOLITION. Test building collapse in Seoul, pilot a monster in Daegu and switch to a warship in New York. Includes keyboard and camera controls.')
 const routes=[
 [0,'palace',t('서울에서 붕괴 방향 읽기','Read a collapse in Seoul'),t('경복궁 전각과 주변 도로를 내려다본 모습','Aerial view of the palace and nearby roads'),
 t('경복궁에서 시작해 광화문 너머의 높은 건물을 찾으세요. 오른쪽 버튼을 누른 채 옆으로 돌려 건물의 옆면과 뒤쪽 도로가 함께 보이게 합니다.','Start above Gyeongbokgung and find a tower beyond the gate. Hold the right mouse button and orbit until you can see both its side and the street behind it.'),
 t('자유 파괴에서 폭탄을 선택해 위층 모서리를 한 번 맞혀 보세요. 불길이 잦아들면 어느 층이 남았는지 확인합니다. 도시 복구 후 같은 건물의 아래층을 맞히고, 처음 떨어진 파편이 뒤쪽 도로까지 닿는지 비교하세요.','In Free mode, drop one bomb on an upper corner. As the flames fade, note which floors remain. Restore the city and try the same tower at street level. Compare how far the first debris travels across the road.')],
 [11,'daegu',t('대구에서 첫 괴수 조종하기','Control your first monster in Daegu'),t('이월드 대관람차 옆의 83타워','83 Tower beside the E-World Ferris wheel'),
 t('83타워 옆 대관람차를 화면 한쪽에 두고 넓은 도로를 찾으세요. 0을 눌러 괴수 소환을 선택하면 차트가 나타납니다. 일반 괴수 한 마리를 고르고 선택을 확정한 뒤 도로를 클릭하세요.','Keep the Ferris wheel beside 83 Tower at the edge of the frame and find a broad road. Press 0 to reveal the summon catalog. Pick a regular monster, confirm and click the road.'),
 t('B를 눌러 괴수 뒤로 시점을 옮기고 W로 전진합니다. 대관람차가 보이면 멈춰서 J와 K를 차례로 써 보세요. 두 공격의 범위를 비교한 다음 수성못 방향으로 시야를 열고 H로 궁극기를 사용하세요.','Press B to move behind the creature and W to advance. Stop when the wheel comes into view. Try J and K in turn and compare their reach. Face the open skyline toward Suseong Lake and press H for the ultimate move.')],
 [1,'harbor',t('뉴욕에서 군함으로 방어하기','Defend New York from the water'),t('맨해튼 강변의 야경과 고층 빌딩','Manhattan towers along the river at night'),
 t('괴수 VS 인간 모드에서 강변에 괴수 한 마리를 소환하세요. 건물이 시야를 가리면 위에서 강의 방향을 확인하고 병기 직접 조종 메뉴에서 군함을 선택합니다.','In Monsters vs Humans, summon one creature on the waterfront. If towers obstruct your view, locate the river from above and select a warship in the vehicle menu.'),
 t('강을 따라 이동하며 마우스로 해안 쪽을 바라보세요. 전용 무기를 선택한 상태라면 같은 버튼을 다시 눌러 군함의 기본 사격으로 돌아갑니다. 방어군이 전멸해도 직접 조종은 계속할 수 있습니다.','Move along the river while looking toward the shore with the mouse. If a special weapon is active, press its button again to return to ship fire. You can keep piloting even after the defense force falls.')]]
 const keys=[['W A S D',t('이동','Move')],[t('우클릭 드래그 / 휠','Right drag / wheel'),t('시점 회전 / 거리 조절','Orbit / zoom')],['0 / B',t('괴수 소환 선택 / 직접 조종 전환','Select summon / toggle control')],['J K L U I O / H',t('괴수 기술 6종 / 궁극기','Six creature moves / ultimate')]]
 const schema={'@context':'https://schema.org','@type':'WebPage',name:title,url,description:desc,inLanguage:lang,about:{'@type':'VideoGame',name:'DEMOLITION',url:base+t('','en')},image:routes.map(r=>base+assets+'/'+r[1]+'-1440.webp')}
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/index.html',`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | DEMOLITION</title><meta name="description" content="${desc}">
<link rel="icon" href="../favicon.ico"><link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ko" href="${base}guide/"><link rel="alternate" hreflang="en" href="${base}guide-en/"><link rel="alternate" hreflang="x-default" href="${base}guide/">
<meta name="robots" content="max-image-preview:large"><meta property="og:title" content="${title}">
<meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:description" content="${desc}">
<meta property="og:image" content="${schema.image[0]}"><meta property="og:image:alt" content="${routes[0][3]}"><meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
${tracking}
<style>
body{margin:auto;padding:0 6vw 4rem;max-width:800px;background:#08111e;color:#e7eef7;font:17px/1.75 system-ui,sans-serif;word-break:keep-all;overflow-wrap:anywhere}
nav,section,header{border-bottom:1px solid #314156;padding:2rem 0}nav,dl div{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap}
a,dt,small{color:#c2ff68;font-weight:700;text-underline-offset:5px}h1,h2{line-height:1.25;text-wrap:balance}h1{font-size:clamp(2rem,5vw,3.3rem)}img{width:100%;height:auto;border-radius:12px}dd{margin:0}dl div{border-top:1px solid #293544;padding:.55rem 0}p,dd{color:#c4d2e1}.play{display:inline-block;padding:.65rem 1rem;background:#bafa5f;color:#08111e;border-radius:8px;text-decoration:none}
</style></head><body><nav><a href="${home}#home">/// DEMOLITION</a><a href="../${t('guide-en','guide')}/index.html" hreflang="${t('en','ko')}">${t('English','한국어')}</a></nav>
<main><header><small>DEMOLITION　/　FIELD MANUAL</small><h1>${title}</h1><p>${desc}</p>
<h2>${t('키보드와 마우스 조작법','Keyboard and mouse controls')}</h2><dl>${keys.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p>${t('소환 취소를 누르면 마지막으로 소환한 한 마리가 사라집니다. 전부 돌려보내려면 Shift를 누른 채 소환 취소를 클릭하세요.','Cancel Summon removes the newest creature. Hold Shift while clicking it to dismiss them all.')}</p></header>
${routes.map(([id,img,h,alt,p,q],i)=>`<section><small>0${i+1}　/　03</small><h2>${h}</h2><img width="1440" height="810" ${i?'loading="lazy"':''} ${attrs(img,'guide')} alt="${alt}"><p>${p}</p><p>${q}</p><a class="play" href="${home}#play-${id}-1">${t(['서울 경복궁','대구 83타워','뉴욕 맨해튼'][i]+'에서 시작','Play in '+['Seoul','Daegu','New York'][i])} ↗</a></section>`).join('')}</main>
<nav><a href="${home}#help">${t('게임 이용 안내','Game help')}</a><a href="${home}#privacy">${t('개인정보 안내','Privacy')}</a></nav></body></html>\n`)
 }
 const pages=['','en','guide/','guide-en/']
 fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n')
}
