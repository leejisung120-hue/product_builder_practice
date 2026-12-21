const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const cityTracks={siren:fs.readFileSync('siren.ogg').toString('base64')}
const runtime='</script><script>/*'+read('node_modules/three/LICENSE')+'*/\n'+read('node_modules/three/build/three.min.js')+'\n</script><script>const cityTracks='+JSON.stringify(cityTracks)+';\n'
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
fs.writeFileSync('index.html',ui+runtime+game+'</script></html>')
const english=translate(ui).replace('lang="ko"','lang="en"').replace('href="en.html" hreflang="en" aria-label="English">EN','href="index.html" hreflang="ko" aria-label="Korean">한국어')
fs.writeFileSync('en.html',english+runtime+translate(game)+'</script></html>')
