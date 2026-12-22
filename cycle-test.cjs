const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1100,height:650}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,500))}})
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.screenshot({path:'night.jpg'})
 await p.evaluate(()=>{let a=traffic.find(a=>a.len>115&&Math.abs(a.line)<450);pos.set(a.vertical?a.line:a.start+a.len/2,0,a.vertical?a.start+a.len/2:a.line);alt=78;pitch=1.32})
 await p.screenshot({path:'streetlights.jpg'})
 await p.evaluate(()=>reset())
 await p.click('#theme')
 await p.screenshot({path:'day.jpg'})
 await p.click('#language')
 console.log(await p.title())
 await p.click('#theme')
 await p.click('nav button:nth-child(10)')
 await p.click('#catalogButton')
 await p.click('#elite')
 console.log(await p.locator('#descBeast').textContent())
 await p.click('#closeBook')
 console.log(await p.evaluate(()=>{
 let log=[]
 for(let i=0;i<cities.length;i++){
 city.value=i;reset();moveCars(.05);if(i===1)renderWorld()
 log.push([i,headlights.count,pools.count])
 if(!beams.visible||!pools.visible||!lampHeads.count||!beams.count)throw Error('Missing lights in city '+i)
 }
 return log
 }))
 await p.screenshot({path:'english.jpg'})
 await p.click('#theme')
 assert.equal(await p.evaluate(()=>beams.visible||headlights.visible||pools.visible),false)
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
