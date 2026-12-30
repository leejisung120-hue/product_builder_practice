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
 await p.selectOption('#city','27')
 assert.equal(await p.locator('#portViews option').count(),10)
 for(let i of f==='index.html'?[0,1,2,3,4,5,6,7,8,9]:[9]){
 await p.selectOption('#portViews',String(i))
 await p.waitForTimeout(180)
 if(errors.length)throw Error(errors[0])
 await p.screenshot({path:'ansan-'+f+'-'+i+'.jpg'})
 }
 console.log(f,await p.evaluate(()=>{
 const icons=buildings.filter(b=>b.icon)
 if(icons.length<15||buildings.some(b=>!Number.isFinite(b.h)))throw Error('broken map')
 for(const b of icons){split(b);if(!b.cells.some(c=>c.live))throw Error('empty landmark')}
 fracture(V(-195,12,-125),9,105);physics(.05)
 reset()
 if(buildings.some(b=>b.icon&&!b.icon.visible))throw Error('reset')
 return [buildings.length,icons.length,ansanMotion.length]
 }))
 await p.selectOption('#city','0');await p.selectOption('#city','27')
 assert.deepEqual(errors,[])
 }
 }finally{await browser.close()}
})()
