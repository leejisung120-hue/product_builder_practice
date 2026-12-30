const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1040,height:640}})
 p.setDefaultTimeout(14000)
 const errors=[]
 p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)})
 await p.route(/^https?:/,r=>r.abort())
 for(const f of ['index.html','en.html']){
 await p.goto(require('url').pathToFileURL(require('path').resolve(f)).href)
 await p.waitForFunction(()=>window.resumeCity)
 if(f==='index.html')await p.click('#theme')
 for(let k of [1,2]){
 await p.selectOption('#city',String(k))
 const count=k===1?9:8
 assert.equal(await p.locator('#portViews option').count(),count)
 for(let i of f==='index.html'?Array.from({length:count},(_,i)=>i):[3]){
 await p.selectOption('#portViews',String(i))
 await p.waitForTimeout(180)
 if(errors.length)throw Error(errors[0])
 await p.screenshot({path:'metro-'+k+'-'+f+'-'+i+'.jpg'})
 }
 console.log(f,await p.evaluate(()=>{
 const icons=buildings.filter(b=>b.icon)
 if(icons.length<10||buildings.some(b=>!Number.isFinite(b.h)))throw Error('broken map')
 for(const b of icons){split(b);if(!b.cells.some(c=>c.live))throw Error('empty landmark')}
 fracture(cityId===1?V(-353,25,406):V(100,8,-121),9,105);physics(.05)
 reset()
 if(buildings.some(b=>b.icon&&!b.icon.visible))throw Error('reset')
 return [buildings.length,icons.length]
 }))
 }
 assert.deepEqual(errors,[])
 }
 }finally{await browser.close()}
})()
