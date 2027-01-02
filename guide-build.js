const fs=require('fs')
const {attrs,dir:assets}=require('./web-images.cjs')
const base='https://product-builder-practice-5st.pages.dev/'
module.exports=function buildGuides(ui,cityData){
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
 const cities=cityData(en)
 const heading=t('어떤 도시와 명소를 선택할 수 있나요?','Which cities and landmarks can I explore?')
 const catalog={'@type':'ItemList','@id':url+'#cities',name:heading,numberOfItems:cities.length,
 itemListElement:cities.map(([name,description],i)=>({'@type':'ListItem',position:i+1,name,description,url:url+'#map-'+i}))}
 const schema={'@context':'https://schema.org','@type':'WebPage',name:title,url,description:desc,inLanguage:lang,mainEntity:catalog,about:{'@type':'VideoGame',name:'DEMOLITION',url:base+t('','en')},image:routes.map(r=>base+assets+'/'+r[1]+'-1440.webp')}
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/index.html',`<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="google-adsense-account" content="ca-pub-8256053097457411">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8256053097457411" crossorigin="anonymous"></script>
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
#cities ul{padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:10px;list-style:none}
#cities a{display:block;padding:14px 18px;border:1px solid #34485e;border-radius:8px;text-decoration:none;background:#101f30}
#cities a:hover,#cities a:focus-visible,#cities li:target a{border-color:#bafa5f}
#cities span{display:block;color:#c4d2e1;font-weight:400;font-size:.92rem}
</style></head><body><nav><a href="${home}#home">/// DEMOLITION</a><a href="../${t('guide-en','guide')}/index.html" hreflang="${t('en','ko')}">${t('English','한국어')}</a></nav>
<main><header><small>DEMOLITION　/　FIELD MANUAL</small><h1>${title}</h1><p>${desc}</p>
<a href="#cities">${t('28개 도시별 명소와 시작 링크','Landmarks and launch links for all 28 maps')} ↓</a>
<h2>${t('키보드와 마우스 조작법','Keyboard and mouse controls')}</h2><dl>${keys.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p>${t('소환 취소를 누르면 마지막으로 소환한 한 마리가 사라집니다. 전부 돌려보내려면 Shift를 누른 채 소환 취소를 클릭하세요.','Cancel Summon removes the newest creature. Hold Shift while clicking it to dismiss them all.')}</p></header>
${routes.map(([id,img,h,alt,p,q],i)=>`<section><small>0${i+1}　/　03</small><h2>${h}</h2><img width="1440" height="810" ${i?'loading="lazy"':''} ${attrs(img,'guide')} alt="${alt}"><p>${p}</p><p>${q}</p><a class="play" href="${home}#play-${id}-1">${t(['서울 경복궁','대구 83타워','뉴욕 맨해튼'][i]+'에서 시작','Play in '+['Seoul','Daegu','New York'][i])} ↗</a></section>`).join('')}
<section id="walks"><h2>${t("시점으로 탐험하는 네 도시","Four cities through the camera")}</h2><p>${t("아래 링크는 해당 시점에서 새 게임을 엽니다. 진행 중인 도시는 초기화됩니다.","Each link starts a new game at the selected viewpoint and resets the current city.")}</p>
<h3>${t("토론토 광장에서 호수까지","Toronto from the square to the lake")}</h3><p>${t("시청 앞 연못에서 두 타워 사이를 바라보세요. 화면을 조금 높이면 두 건물이 반원을 그리며 중앙 회의장을 감싸는 모습이 보입니다. 하버프런트로 옮긴 뒤 요트의 돛을 기준으로 시점을 낮춰 보세요. CN 타워와 로저스 센터 지붕이 겹치는 위치를 찾는 것이 목표입니다.","Start at the reflecting pool. Raise the camera until the curved towers frame the central chamber. Switch to Harbourfront and lower the camera toward the sails. Can you line up the CN Tower with the roof of Rogers Centre?")}</p><a href="${home}#play-7-3">${cities[7][0]} ${t("코스 시작","Start tour")} ↗</a>
<h3>${t("상하이의 강 양쪽 비교하기","Compare the two banks of Shanghai")}</h3><p>${t("와이탄에서 시계탑 양쪽의 돔 지붕과 기둥을 찾아보세요. 황푸강 시점으로 바꿔 강을 따라 회전하면 반대편에 계단처럼 좁아지는 진마오 타워와 꼭대기가 뚫린 세계금융센터가 보입니다. 야간 모드에서는 건물 가장자리 조명을 따라 두 탑을 구분하기 쉽습니다.","Find the clock tower and domes on the Bund. Switch to the Huangpu River and rotate along the water. Look for the stepped crown of Jin Mao Tower and the opening at the top of the World Financial Center. At night, follow the illuminated edges to tell them apart.")}</p><a href="${home}#play-8-5">${cities[8][0]} ${t("코스 시작","Start tour")} ↗</a>
<h3>${t("싱가포르의 나선과 꽃잎","Spirals and petals in Singapore")}</h3><p>${t("헬릭스 브리지를 옆에서 보면 두 줄의 조명이 교차합니다. 다리 끝에서 길이 방향으로 돌려 나선이 겹치는 모습을 확인하세요. 다음으로 아트사이언스 뮤지엄을 위에서 내려다보며 높이가 다른 열 개의 꽃잎을 찾아보세요.","From the side of Helix Bridge, trace the two crossing bands of light. Turn to look down the deck and watch the spirals overlap. Then view the ArtScience Museum from above and count its ten petals of different heights.")}</p><a href="${home}#play-9-8">${cities[9][0]} ${t("코스 시작","Start tour")} ↗</a>
<h3>${t("리우 경기장의 단면 관찰","Explore the stadium in Rio")}</h3><p>${t("마라카낭 위에서 잔디와 좌석, 흰 지붕의 경계를 살펴보세요. 자유 플레이에서 지붕 한쪽을 한 번 타격하고 카메라를 낮춰 빈 곳으로 관중석이 얼마나 보이는지 비교하세요. 초기화하면 같은 건물을 다른 각도에서 다시 실험할 수 있습니다.","Look down into Maracanã and identify the pitch, seating tiers and white canopy. In free play, strike one edge of the canopy once. Lower the camera to see how much of the stands the opening reveals. Reset the city to repeat from another angle.")}</p><a href="${home}#play-10-3">${cities[10][0]} ${t("코스 시작","Start tour")} ↗</a></section>
<section id="cities"><small>DEMOLITION　/　MAPS</small><h2>${heading}</h2>
<p>${t('DEMOLITION에는 실제 도시에서 영감을 받은 28개 가상 맵이 있습니다. 도시 이름을 누르면 해당 맵의 기본 시점에서 새 게임이 열립니다. 지형과 명소 사이 거리는 플레이에 맞게 조정했습니다.','DEMOLITION includes 28 fictional maps inspired by real cities. Select a city to start a new game at its default viewpoint. Terrain and distances between landmarks are adapted for gameplay.')}</p>
<h3>${t('경기장과 바다를 한 맵에서 보려면 어디가 좋나요?','Which map combines a stadium and a coastal route?')}</h3>
<p>${t('안산에서 시작해 상단 명소 메뉴에서 와스타디움을 선택하세요. 관중석과 트랙을 위에서 본 뒤 시화나래 달전망대, 탄도항과 누에섬 순으로 이동하면 방조제와 풍력발전기 세 기를 볼 수 있습니다.','Start in Ansan and choose Wa Stadium from the viewpoint menu. Look down into the stands, switch to Sihwa Narae Moon Observatory and finish at Tando Port and Nue Island to see the sea wall and three wind turbines.')}</p>
<ul>${cities.map(([name,landmarks],i)=>`<li id="map-${i}"><a href="${home}#play-${i}-0">${name} ↗<span>${landmarks}</span></a></li>`).join('')}</ul></section></main>
<nav><a href="${home}#help">${t('게임 이용 안내','Game help')}</a><a href="${home}#privacy">${t('개인정보 안내','Privacy')}</a></nav></body></html>\n`)
 }
 const pages=['','en','guide/','guide-en/']
 fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+pages.map(p=>'  <url><loc>'+base+p+'</loc></url>').join('\n')+'\n</urlset>\n')
}
