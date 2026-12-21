const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8')
const cityTracks={}
for(let name of ['siren.ogg'])cityTracks[name.split('.')[0]]=fs.readFileSync(name).toString('base64')
fs.writeFileSync('index.html',read('ui.html')+'</script><script>/*'+read('node_modules/three/LICENSE')+'*/\n'+read('node_modules/three/build/three.min.js')+'\n</script><script>const cityTracks='+JSON.stringify(cityTracks)+';\n'+read('game.js')+'</script></html>')
