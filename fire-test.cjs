const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1100,height:670}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))errors.push(m.text())})
 await p.route(/^https?:/,r=>r.abort())
 for(const file of ['index.html','en.html']){
 await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 await p.waitForFunction(()=>window.resumeCity&&jet.visible&&!vehicle&&!drive&&!war)
 const n=await p.evaluate(()=>{
 pos.set(0,0,175);alt=283;pitch=.54
 fracture(V(0,6,110),9,165)
 for(let i=0;i<62;i++){physics(.06);cityFires.step(.06)}
 fracture(V(175,12,140),9,93)
 for(let i=0;i<7;i++){physics(.06);cityFires.step(.06)}
 return cityFires.count})
 console.log(file,n,errors.slice(0,1));assert(n>3&&n<=220)
 await p.waitForTimeout(350)
 if(file==='index.html')await p.screenshot({path:'fire-city.jpg'})
 assert.deepEqual(await p.evaluate(()=>{cityFires.step(65);let n=cityFires.count;cityFires.hit(buildings[0],V(),true);reset();return [n,cityFires.count]}),[0,0])
 assert.deepEqual(errors,[])
 }
 }finally{await browser.close()}
})()
