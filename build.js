const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const cityTracks={siren:fs.readFileSync('siren.ogg').toString('base64')}
const runtime='/*'+read('node_modules/three/LICENSE')+'*/\n'+read('node_modules/three/build/three.min.js')+'\nconst cityTracks='+JSON.stringify(cityTracks)+';\n'
const ui=read('ui.html'),game=read('game.js')
const dict=require('./en.json')
function translate(source){
 return source.replace('3D 가속을 켠 Edge 또는 Chrome에서 열어 주세요','Enable 3D acceleration in Edge or Chrome')
 .replaceAll('휠 확대/축소','Scroll to zoom')
 .replace('직접 조종 시 H키로 ','Press H to use ').replace(' 기술을 사용합니다',' while piloting')
 .replace(/[가-힣]+(?: [가-힣]+)*/g,key=>{
 if(!dict[key])throw Error('Missing translation for '+key)
 return dict[key]
 })
}
function cityData(en){
 const rows=game.split('const cities=[')[1].split('\n]')[0]
 return Array.from(rows.matchAll(/\['([^']+)','([^']+)'/g),m=>m.slice(1).map(s=>en?translate(s):s))
}
function buildPage(en){
 const cityNames=cityData(en).map(row=>row[0])
 if(cityNames.length!==28)throw Error('Check city list')
 const {head,html}=require('./field')(en,cityNames)
 const shell=en?translate(ui).replace('lang="ko"','lang="en"').replace('href="en.html" hreflang="en" aria-label="English">EN','href="index.html" hreflang="ko" aria-label="Korean">한국어'):ui
 const home=en?'Guide':'가이드'
 const content=shell.replace('<meta name="robots" content="noindex">','').replace(/<title>.*?<\/title>/,head)
 .replace('<html lang=', '<html class="reading" lang=')
 .replace('</style>','\n'+read('field.css')+'</style>')
 .replace('<header>',()=>'<body>'+html+'<header>')
 .replace('<div class="meter">','<a id="guideLink" aria-label="'+home+'" href="#guide">'+home+'</a><div class="meter">')
 .replace('id="language" href="'+(en?'index':'en')+'.html"', 'id="language" href="'+(en?'index':'en')+'.html#play"')
 if(en)fs.writeFileSync('game-en.js',translate(game))
 const setup="</script><script>"+(en?translate(read('inquiry.js')):read('inquiry.js'))+"</script>"
 fs.writeFileSync(en?'en.html':'index.html',content+setup+'<script>'+read('daily.js')+'\n'+read('landing.js')+'</script></body></html>')
}
fs.writeFileSync('city-runtime.js',runtime)
buildPage(false)
buildPage(true)
require('./guide-build')(ui,cityData)
