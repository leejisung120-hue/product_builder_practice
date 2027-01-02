// Static content is available before WebGL starts and to browsers without scripting.
const {attrs,dir}=require('./web-images.cjs')
module.exports=function field(en,names){
 const t=(ko,english)=>en?english:ko
 const base='https://product-builder-practice-5st.pages.dev/'
 const url=base+(en?'en':'')
 const lang=en?'index.html':'en.html'
 const title=t('도시 파괴 게임 DEMOLITION | 3D 괴수 소환과 병기 조종','DEMOLITION | 3D City Destruction Game with Monsters and Vehicles')
 const desc=t('3D 도시 파괴 게임 DEMOLITION에서 28개 도시를 탐험하고 괴수 19종과 병기 14종을 직접 조종하세요. 서울, 대구, 뉴욕에서 시작하는 플레이 코스와 조작법을 확인하세요.','Play DEMOLITION, a 3D city destruction game with 28 cities, 19 monsters and 14 vehicles. Try guided routes in Seoul, Daegu and New York.')
 const play=t('자유 플레이','Free play'),guide=t('플레이 가이드','Play guide'),cities=t('도시 탐험','City tours'),help=t('이용 안내','Help'),privacy=t('개인정보 안내','Privacy'),contact=t('문의하기','Contact')
 const head=`<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="max-image-preview:large">
<link rel="alternate" hreflang="x-default" href="${base}">
<meta property="og:type" content="website"><meta property="og:site_name" content="DEMOLITION">
<meta property="og:locale" content="${en?'en_US':'ko_KR'}">
<meta property="og:image:alt" content="${t('서울 상공에서 검은 태양을 부르는 무극','Mugeuk eclipses the sun over Seoul')}">
<meta name="twitter:card" content="summary_large_image">
<meta name="google-adsense-account" content="ca-pub-8256053097457411">
<link rel="canonical" href="${url}"><link rel="alternate" hreflang="ko" href="${base}"><link rel="alternate" hreflang="en" href="${base}en">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="${base}${dir}/eclipse-1440.webp"><meta property="og:url" content="${url}">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'VideoGame',name:'DEMOLITION',description:desc,url,image:base+dir+'/eclipse-1440.webp',inLanguage:en?'en':'ko',gamePlatform:'Web browser',playMode:'https://schema.org/SinglePlayer'})}</script>`
 const key=(a,b)=>`<div><kbd>${a}</kbd><span>${b}</span></div>`
 const card=(id,view,img,name,caption,route)=>`<article><img width="1440" height="810" loading="lazy" ${attrs(img,'card')} alt="${caption}"><div><h3>${name}</h3><p>${route}</p><a href="#play-${id}-${view}">${t(''+name+'에서 시작','Play in '+name+'')} ↗</a></div></article>`
 const answers=[]
 function qa(q,a){
 answers.push({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}})
 return `<details><summary>${q}</summary><p>${a}</p></details>`
 }
 const featured=[13,1,4,7,6]
 const colors=["#136ade","#1877f2","#5954df","#52657a","#109b60","#1685fa","#ef490c","#168cc3","#398452","#cf443c","#d83855","#7554ea","#cc1630","#101114","#0a66c2","#575bb9","#ec6123","#3479ce","#293950","#344059","#337c68"]
 const services=[
 ['share','공유 옵션 더보기','a2a'],['facebook','Facebook'],['mastodon','Mastodon'],['email','이메일'],
 ['whatsapp','WhatsApp'],['bluesky','Bluesky'],['reddit','Reddit'],['telegram','Telegram'],['sms','SMS'],
 ['google_gmail','Gmail','gmail'],['pocket','Pocket'],['facebook_messenger','Messenger'],['pinterest','Pinterest'],
 ['threads','Threads'],['linkedin','LinkedIn'],['microsoft_teams','Microsoft Teams'],['mix','Mix'],
 ['google_translate','Google 번역'],['amazon_wish_list','Amazon 위시리스트','amazon'],['aol_mail','AOL Mail','aol'],['balatarin','Balatarin']
]
 function shareButton(i){
 const [service,label,icon=service]=services[i]
 const target=encodeURIComponent(base)
 const route=service==='share'?'share#url='+target+'&amp;title=':'add_to/'+service+'?linkurl='+target+'&amp;linkname='
 return '<a href="https://www.addtoany.com/'+route+'" aria-label="'+label+'" title="'+label+'" target="_blank" rel="noopener noreferrer"><img src="https://static.addtoany.com/buttons/'+icon+'.svg" alt="'+label+'" width="32" height="32" style="background:'+colors[i]+'"><span>'+label+'</span></a>'
 }
 const html=`<div id="field">
 <div class="bar"><a href="#home" class="brand"><span>///</span> DEMOLITION</a><div class="links"><a href="#guide">${guide}</a><a href="#tours">${cities}</a><a href="#help">${help}</a><a href="#privacy">${privacy}</a></div><a href="${lang}#home" class="lang">${t('EN','한국어')}</a></div>
 <div class="hero" id="home"><img ${attrs('eclipse','hero')} fetchpriority="high" width="1440" height="810" alt="${t('서울 상공에서 검은 태양을 부르는 무극의 실제 플레이 장면','Mugeuk eclipses the sky above Seoul during gameplay')}">
 <div class="intro"><div class="tag">DEMOLITION　 /　 3D SANDBOX</div>
 <h1>${t('도시 파괴','DEMOLITION')}</h1>
 <p>${t('거대 드래곤 무극으로 검은 태양을 소환하세요. 단 세 번의 공격으로 도시를 얼마나 파괴할 수 있을까요?','Summon a black sun as Mugeuk, the giant dragon. How much of the city can you destroy in just three moves?')}</p>
 <div class="dailyBox"><div class="today"><span>${t('오늘의 도전','Daily challenge')} · <span id="todayCity" data-names='${JSON.stringify(names)}'></span></span><span id="todayBest"></span></div>
 <div class="actions"><a id="dailyLink" href="#daily">${t('무극으로 도전','Play as Mugeuk')} ↗</a><a class="go" href="#play">▶ ${play}</a></div>
 <div class="fine">${t('설치·가입 없이 바로 플레이　·　매일 자정 도시 교체 (한국 시간)','No install or signup · New city at midnight KST')}</div></div>
 <div class="stats">${t('도시 28곳　 /　 괴수 19종　 /　 조종 병기 14종','28 CITIES　 /　 19 CREATURES　 /　 14 VEHICLES')}</div></div></div>
 <div class="wrap">${en?'':`
<!-- AddToAny BEGIN -->
<div id="shareLinks" role="group" aria-label="게임 공유">
<div class="shareTop">
<strong><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="5" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 10.5 15 6.5M8 13.5 15 17.5"/></svg>게임 공유</strong>
<div class="shareQuick">${featured.map(shareButton).join('')}</div>
<button id="moreShare" hidden aria-controls="shareMore" aria-expanded="false">더보기<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
<button id="copyGame" hidden><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/></svg><span aria-live="polite">링크 복사</span></button>
</div>
<div id="shareMore">${services.map((_,i)=>featured.includes(i)?'':shareButton(i)).join('')}</div>
</div>
<!-- AddToAny END -->`}
 <section id="guide"><div class="tag">01　 /　 FIELD MANUAL</div><h2>${t('도시 파괴 게임 조작법과 모드 선택','City destruction game controls and modes')}</h2>
 <p>${t('DEMOLITION은 설치나 회원가입 없이 브라우저에서 혼자 즐기는 3D 도시 파괴 게임입니다. 건물이 무너지는 과정을 관찰하거나, 괴수와 방어군 중 한쪽을 직접 조종할 수 있습니다.','DEMOLITION is a single-player 3D city destruction game that runs in a browser without a download or account. Watch structures collapse or take control of a monster or a defending vehicle.')}</p>
 <h3>${t('처음에는 어떤 모드를 선택하면 좋을까요?','Which mode should I try first?')}</h3>
 <dl class="modeList">
 <dt>${t('자유 파괴','Free mode')}</dt><dd>${t('같은 건물의 위층과 아래층을 따로 공격해 보고 싶다면 자유 파괴를 고르세요. 두 실험 사이에 도시 복구를 눌러 같은 조건에서 비교할 수 있습니다.','Choose Free mode to compare impacts on the roof and base of the same building. Restore the city between attempts to start from the same conditions.')}</dd>
 <dt>${t('괴수 VS 인간','Monsters vs Humans')}</dt><dd>${t('군대가 출동하는 전투를 원한다면 이 모드에서 괴수를 소환하세요. B로 괴수를 조종하거나 병기 직접 조종 메뉴에서 전차를 선택하세요.','Summon a creature in this mode to trigger a military response. Press B to control the monster or choose a tank from the vehicle menu.')}</dd>
 <dt><a href="#daily">${t('오늘의 도전','Daily challenge')} ↗</a></dt><dd>${t('짧게 기록을 겨루려면 무극으로 검은 태양을 먼저 쓰고 두 번 더 공격하세요. 세 번째 공격 후 도시 파괴율이 점수가 됩니다.','For a short score run, summon the eclipse as Mugeuk, then attack twice more. Your score is the percentage of the city destroyed after the third move.')}</dd>
 </dl>
 <p><a href="${en?'guide-en':'guide'}/index.html#cities">${t('28개 도시와 대표 명소를 보고 시작 위치 고르기','Choose a starting map from 28 cities and their landmarks')} ↗</a></p>
 <p><a href="${en?'guide-en':'guide'}/index.html">${t('도시 파괴 조작법과 서울·대구·뉴욕 플레이 공략','Game controls and walkthroughs for Seoul, Daegu and New York')} ↗</a></p>
 <div class="columns"><div><h3>${t('자유 파괴에서 균열 관찰하기','Trace a fracture in Free mode')}</h3>
 <p>${t('처음에는 서울에서 우클릭으로 시점을 옆으로 돌려 고층 건물 두 동을 나란히 놓아 보세요. 한쪽은 꼭대기, 다른 쪽은 아래층을 폭탄으로 맞혀 보세요. 파편이 떨어지는 위치와 남은 층이 기울어지는 방향을 비교하면 충돌 지점에 따른 차이가 드러납니다.','In Seoul, drag with the right mouse button until two towers sit side by side. Drop a bomb near the top of one and near the base of the other. Watch where debris lands and which way the remaining floors tilt.')}</p>
 <p>${t('두 번째 실험은 같은 도로에 폭탄을 반복해 떨어뜨리는 겁니다. 지면 가까이 시점을 낮춰 구덩이의 가장자리를 관찰하세요. 파괴율은 건물 피해를 기준으로 하므로 지면이 깊게 파여도 같은 비율로 오르지 않습니다.','For a second experiment, hit the same patch of road repeatedly. Lower the camera to see the rim of the crater. The percentage tracks building damage, so a deeper crater need not raise the score.')}</p></div>
 <div><h3>${t('괴수 VS 인간에서 방어선 지키기','Hold the line in Monsters vs Humans')}</h3>
 <p>${t('상단의 게임 모드를 바꾸고 하단의 괴수 소환을 누르세요. 처음에는 일반 괴수 한 마리를 도심에 놓고 자동 방어군의 출동을 지켜보세요. 병기 직접 조종에서 전차를 고르면 같은 교전을 지상에서 이어갈 수 있습니다.','Switch game modes and select Summon on the bottom bar. Place one regular creature downtown and watch the defense force deploy. Choose a tank from the vehicle menu to join the same encounter at street level.')}</p>
 <p>${t('방어군이 전멸해도 직접 조종은 유지됩니다. 하단 오른쪽의 전용 무기를 선택하면 다음 클릭부터 그 무기로 공격합니다. 탑승 중에는 같은 버튼을 다시 눌러 탑승 병기의 기본 사격으로 복귀하세요.','You keep control after the defense force falls. Select a special weapon on the right of the bottom bar to use it on your next click. While piloting, select it again to return to the vehicle’s own weapon.')}</p></div></div>
 <div class="keys">${key('W A S D',t('이동 · 탑승 시 전후진과 선회','Move or steer a vehicle'))}${key(t('우클릭 드래그','Right drag'),t('시점 회전 · 휠로 거리 조절','Orbit the camera · scroll to zoom'))}${key('0　/　B',t('괴수 소환 선택 / 직접 조종 전환','Select Summon / toggle creature control'))}${key('J K L U I O',t('괴수 공격 6종 · 차트에서 이름 확인','Six creature moves listed in the catalog'))}${key('H',t('괴수 전용 기술 발동','Use the creature’s signature move'))}${key('F　/　R',t('자유 시점 초기화 / 도시 복구','Reset free camera / rebuild city'))}${key('Space',t('항공모함 출격·복귀 / 잠수함 잠수·부상','Launch or recall aircraft / dive or surface'))}${key('Esc',t('병기 또는 괴수 조종 종료','Leave the vehicle or creature'))}</div>

 <p><a href="${en?"guide-en/":"guide/"}#walks">${t("도시별 관찰 코스와 28개 맵 공략","Guided walks and all 28 maps")} ↗</a></p></section>
 <section id="tours"><div class="tag">02　 /　 CITY ROUTES</div><h2>${cities}</h2><p>${t('실제 명소를 모티브로 재구성한 가상의 도시입니다. 아래 코스를 선택하면 현재 전투가 초기화되고 해당 시점으로 이동합니다.','These fictional maps reinterpret real landmarks. Starting a route resets your current battle and moves the camera to the featured location.')}</p>
 <div class="routes">
 ${card(0,1,'palace',t('서울 · 경복궁','Seoul · Gyeongbokgung'),t('경복궁을 위에서 내려다본 게임 화면','In-game view of the palace grounds'),t('전각의 지붕을 위에서 둘러본 뒤 광화문으로 옮겨 보세요. 같은 축에 놓인 문과 마당이 낮은 시점에서 어떻게 겹쳐 보이는지 비교할 수 있습니다.','Survey the tiled roofs, then switch to Gwanghwamun. Notice how the gates and courtyards overlap along a single axis from lower down.'))}
 ${card(11,1,'daegu',t('대구 · 83타워','Daegu · 83 Tower'),t('83타워와 이월드 대관람차','83 Tower and the E-World Ferris wheel'),t('타워 옆 대관람차를 기준으로 한 바퀴 돌아보세요. 이월드에서 수성못으로 시점을 바꾸면 멀리 산과 아파트가 겹쳐 있는 분지의 모습을 볼 수 있습니다.','Orbit the tower with the Ferris wheel in view. Switch from E-World to Suseong Lake and trace the layers of apartments and hills at the edge of the basin.'))}
 ${card(1,1,'harbor',t('뉴욕 · 맨해튼','New York · Manhattan'),t('강과 고층 건물이 보이는 야간 맨해튼','Night view of the Manhattan waterfront'),t('원 월드 트레이드 센터 위에서 강을 찾은 다음 군함에 탑승해 보세요. 수면 가까이 내려가면 높은 건물들이 겹쳐져 강변의 첫 번째 건물 뒤로 도심이 가려집니다.','Find the river beside One World Trade Center and board a ship. At water level, the first row of towers hides most of the city you could see from the air.'))}
 </div></section>
 <section id="creatures"><div class="tag">03　 /　 CREATURE NOTES</div><h2>${t('무극을 상대하는 두 가지 방법','Two ways to encounter Mugeuk')}</h2>
 <div class="columns"><div><h3>${t('드래곤의 시점','As the dragon')}</h3><p>${t('괴수 소환을 누른 뒤 괴수 차트에서 프리미엄 괴수와 무극을 선택하세요. 소환 준비를 누르고 도시를 클릭한 다음 B로 조종합니다. 강을 정면에 두고 H를 누르면 검은 태양의 하강과 충격파가 빌딩에 가리지 않고 보입니다.','Select Summon, open the catalog and pick Mugeuk from the premium roster. Confirm, click the city and press B. Face the river before pressing H for a clear view of the descending eclipse and shock wave.')}</p>
 <p>${t('무극의 뒷발은 긴 몸통 아래에서 무게를 지탱하고 날개는 손목에서 뻗은 뼈 사이에 막이 펼쳐지는 구조입니다. 차트에서 옆으로 돌려 보면 숨을 쉴 때 목이 들리고 꼬리 끝까지 움직임이 이어집니다.','The hind feet support a long torso. Each wing stretches between spars spreading from the wrist. Turn the model sideways in the catalog to see the breathing motion reach the neck and the ripple travel down the tail.')}</p></div>
 <div><h3>${t('방어군의 시점','As the defender')}</h3><p>${t('무극의 체력은 6,000입니다. 자동 방어군의 탄환은 흡수되므로 직접 공격해야 합니다. 좁은 골목에서는 궤도 관통창으로 한 지점을 노리고, 여러 괴수가 겹치면 중력 압축탄이나 플라스마 파동으로 범위를 넓혀 보세요.','Mugeuk has 6,000 HP and absorbs automated military fire. Take control yourself. Aim the Orbital Lance at a single point in a narrow street, or use Gravity Imploder or Plasma Wave when several creatures overlap.')}</p>
 <p>${t('비교 실험을 하려면 자동 이동을 끈 채 같은 곳에서 전용 무기를 하나씩 써 보세요. 재사용 시간이 끝날 때까지 남은 초는 각 버튼에 표시됩니다. 소환 취소를 누르면 가장 최근 한 마리, Shift와 함께 누르면 전부 물러납니다.','For a controlled comparison, leave roaming off and try each weapon at the same location. The buttons count down in seconds. Dismiss removes the latest summon, while Shift-click dismisses the whole group.')}</p></div></div></section>
 <section id="help"><div class="tag">04　 /　 SUPPORT</div><h2>${help}</h2>
 ${qa(t('도시 파괴 게임에서 한국 도시는 어디를 선택할 수 있나요?','Which South Korean cities can I play in DEMOLITION?'),t('서울, 대구, 부산, 인천, 안산을 선택할 수 있습니다. 서울에서는 경복궁, 대구에서는 83타워, 부산에서는 광안대교, 인천에서는 송도, 안산에서는 와스타디움과 누에섬을 찾아보세요.','Choose Seoul for Gyeongbokgung, Daegu for 83 Tower, Busan for Gwangan Bridge, Incheon for Songdo or Ansan for Wa Stadium and Nue Island.'))}
 ${qa(t('오늘의 도전 기록은 어디에 저장되나요?','Where is my daily score saved?'),t('오늘의 최고 기록과 연속 도전 일수는 사용하는 브라우저에 저장됩니다. 기기 간에 동기화되지 않으며 사이트 데이터를 삭제하면 기록도 사라집니다. 도전 도시는 한국 시간 자정을 기준으로 정해집니다.','Your daily best and streak stay in this browser. They do not sync across devices and are removed when you clear site data. The daily city follows the calendar day in Korea.'))}
 ${qa(t('게임 화면이 열리지 않으면 어떻게 하나요?','Why is the game screen blank?'),t('3D 그래픽을 지원하는 브라우저가 필요합니다. Edge나 Chrome의 그래픽 가속을 켜고 브라우저를 다시 시작해 보세요. 프레임이 느리다면 도시 복구 후 괴수 한 마리부터 시작하세요. 새로고침하면 전투 진행 상황이 사라집니다.','Use a WebGL-capable browser. Enable graphics acceleration in Edge or Chrome and restart it. If performance drops, rebuild and start with a single creature. Reloading discards the battle.'))}
 ${qa(t('괴수가 움직이지 않는 이유는 무엇인가요?','Why does my creature stay put?'),t('기본 설정은 제자리 공격입니다. 자동 이동을 켜면 직접 조종하지 않는 괴수들이 도시를 돌아다닙니다. 직접 조종 중에는 이동 키를 누를 때만 지상 위치가 바뀝니다.','Creatures attack in place by default. Turn on roaming to let autonomous creatures move around. During direct control, only movement input changes your ground position.'))}
 ${qa(t('소리와 낮밤 설정은 어디에서 바꾸나요?','How do I change the sound or time of day?'),t('게임 상단에서 소리 버튼을 확인한 뒤 화면을 한 번 클릭하세요. 화이트 모드는 낮, 다크 모드는 밤으로 바뀝니다. 야간에는 자동차 전조등과 가로등을 비교해 보세요.','Check the sound switch and click inside the game. Light mode brings daylight and dark mode brings night. Look for headlights and street lamps after dark.'))}
 <p>${t('DEMOLITION은 도시 모형의 파괴와 괴수의 움직임을 실험하는 1인용 웹 게임입니다. 실제 도시의 구조나 건축물의 안전성을 예측하는 용도로 사용할 수 없습니다. 번쩍이는 효과와 경보음이 포함됩니다.','DEMOLITION is a single-player experiment in destructible city models and creature motion. It cannot predict real structural safety. Gameplay includes flashing effects and sirens.')}</p>
 <p>${t('오류를 제보할 때는 도시 이름, 선택한 무기와 문제가 발생한 순서를 적어 주세요. 댓글 신고나 제휴 문의도 아래 양식에서 받습니다.','For bug reports, include the city, selected weapon and steps to reproduce. Use the same form for comment reports and partnerships.')}</p>
 <button id="fieldContact">${contact} ↗</button></section>
 <section id="privacy"><h2>${privacy}</h2>
 <p>${t('게임 자체는 회원 가입 없이 실행됩니다. 브라우저의 로컬 저장소에 화면 테마와 일일 도전 날짜, 최고 파괴율, 연속 도전 일수를 저장합니다. 사이트 데이터를 지우면 이 설정도 삭제됩니다. 웹 접속 시 호스팅 제공자가 요청 경로, IP 주소와 브라우저 정보 등을 처리할 수 있습니다.','No game account is needed. Your theme, challenge date, best daily score and streak are saved in browser local storage. Clearing site data removes it. The web host may process request paths, IP addresses and browser information.')}</p>
 <p>${t('문의 양식을 제출하면 이름, 이메일과 문의 내용이 Formspree를 통해 운영자에게 전달됩니다. 답변이 필요한 정보만 입력하고 민감한 정보는 적지 마세요. 문의 내역 삭제 요청도 같은 양식으로 보낼 수 있습니다.','Submitting the form sends your name, email and message to the operator through Formspree. Include only what is necessary for a reply. You can request deletion through the same form.')} <a href="https://formspree.io/legal/privacy-policy/">Formspree ↗</a></p>
 <p>${t('댓글을 열면 Disqus가 로드되며 쿠키와 기기 정보 등을 처리할 수 있습니다. 댓글은 공개되므로 개인정보를 남기지 마세요. 서비스별 데이터 관리 방법은 아래 정책을 확인하세요.','Opening comments loads Disqus, which may use cookies and device data. Comments are public. Avoid including personal details. See provider policies for data controls.')} <a href="https://disqus.com/privacy-policy/">Disqus ↗</a> · <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare ↗</a> · <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub ↗</a></p>
 <p>${t('방문 통계 분석을 위해 Google Analytics 4를 사용합니다. 페이지 조회, 플레이 시작과 도전 결과, 기기 정보 등이 Google에 전송되며 쿠키가 사용될 수 있습니다. Microsoft Clarity를 통해 클릭과 스크롤 등 이용 행동을 분석하며 세션 재생과 히트맵을 위해 정보가 Microsoft에 전송될 수 있습니다. 별도 공략 페이지에서만 Google AdSense를 불러옵니다. Google 및 광고 파트너가 광고 제공과 성과 측정을 위해 쿠키, IP 주소, 기기 식별자와 방문 기록을 사용할 수 있습니다. 댓글 등 외부 서비스의 쿠키는 브라우저 설정에서 관리할 수 있습니다.','We use Google Analytics 4 to measure visits. Page views, game starts, challenge results and device information are sent to Google and cookies may be used. We use Microsoft Clarity to analyze interactions such as clicks and scrolling. Data may be sent to Microsoft for session replays and heatmaps. Only the separate guide pages load Google AdSense. Google and its advertising partners may use cookies, IP addresses, device identifiers and browsing history to serve and measure ads. You can control third-party cookies in your browser settings.')}</p>
 <p><a href="https://policies.google.com/technologies/partner-sites">${t("Google의 데이터 사용 방식","How Google uses data")}</a> · <a href="https://myadcenter.google.com/">${t("광고 개인 최적화 설정","Ad personalization settings")}</a></p></section>
 <div class="end">DEMOLITION　 <a href="#home">${t('맨 위로','Back to top')} ↑</a></div></div></div>`
 const round=`<div id="roundHUD"><div><span id="roundCity"></span><div id="roundTip"></div></div><button id="exitDay">${t('자유 플레이','Free play')}</button></div>
 <dialog id="recap" aria-labelledby="roundTitle"><div class="roundTag">DEMOLITION　 /　 DAILY</div><h2 id="roundTitle"></h2><div id="roundScore"></div><p id="roundBest"></p><p id="nextCity"></p><button id="retryDay">${t('다시 도전','Retry')}</button><button id="copyDay">${t('기록 공유 링크 복사','Copy score and link')}</button><button id="keepPlaying">${t('자유 플레이 계속하기','Continue in free play')}</button><div id="copyNote" role="status"></div></dialog>`
 const faq={'@context':'https://schema.org','@type':'FAQPage','@id':url+'#help',inLanguage:en?'en':'ko',mainEntity:answers}
 return {head:head+'\n<script type="application/ld+json">'+JSON.stringify(faq)+'</script>',html:html+round+'<div id="loadState" hidden role="status">'+t("도시 불러오는 중…","Loading city…")+'</div>'}
}
