const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1050,height:650}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text())})
 await p.route(/^https?:/,r=>r.abort())
 for(const file of ['index.html','en.html']){
 await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 await p.waitForFunction(()=>window.resumeCity)
 if(await p.evaluate(()=>document.documentElement.classList.contains('light'))!==(file==='index.html'))await p.click('#theme')
 await p.selectOption('#city','27')
 for(const key of ['carrier','battleship','ship','sub']){
 await p.selectOption('#helm',key)
 assert.equal(await p.evaluate(()=>{
 let v=vehicle;v.orbit+=2.14;v.zoom=v.key==='sub'?.52:v.key==='ship'?.56:.69
 v.tilt=.42
 let geo=v.unit.geometry
 return geo.attributes.position.array.every(Number.isFinite)&&geo.attributes.normal.array.every(Number.isFinite)&&v.unit.geometry===equipment(v.key).geometry
 }),true)
 await p.waitForFunction(()=>vehicle.elapsed>.08)
 await p.keyboard.down('w')
 await p.waitForFunction(()=>vehicle.foam.visible&&vehicle.foam.material.uniforms.power.value>.78)
 await p.screenshot({path:'fleet-'+file+'-'+key+'.jpg'})
 await p.keyboard.up('w')
 if(key==='sub'||key==='carrier'){
 await p.click('#aux')
 assert(await p.evaluate(()=>!!(vehicle.flying||vehicle.dive)))
 await p.click('#aux')
 }else{
 await p.click('#salvo')
 assert(await p.evaluate(()=>vehicle.cd>0))
 }
 await p.click('#disembark')
 console.log(file,key)
 }
 assert.deepEqual(errors,[])
 }
 }finally{await browser.close()}
})()
