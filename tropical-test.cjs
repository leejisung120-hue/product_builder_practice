const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 for(const f of ['en.html','index.html']){
 const p=await browser.newPage({viewport:{width:1040,height:640}})
 p.setDefaultTimeout(60000)
 const errors=[]
 p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)})
 await p.route(/^https?:/,r=>r.abort())

 await p.goto(require('url').pathToFileURL(require('path').resolve(f)).href)
 await p.waitForFunction(()=>window.resumeCity)
 if(f==='index.html')await p.click('#theme')
 for(let k of [9,10]){
 await p.selectOption('#city',String(k))
 const count=9
 assert.equal(await p.locator('#portViews option').count(),count)
 for(let i of f==='index.html'?Array.from({length:count},(_,i)=>i):[3]){
 await p.selectOption('#portViews',String(i))
 await p.waitForTimeout(180)
 if(errors.length)throw Error(errors[0])
 await p.screenshot({path:'tropical-'+k+'-'+f+'-'+i+'.jpg'})
 }
 console.log(f,await p.evaluate(()=>{
 const icons=buildings.filter(b=>b.icon)
 if(icons.length<7||buildings.some(b=>!Number.isFinite(b.h)))throw Error('broken map')
 for(const b of icons){split(b);if(!b.cells.some(c=>c.live))throw Error('empty landmark')}
 fracture(cityId===9?V(367,65,76):V(-524,20,-97),9,105);physics(.05)
 reset()
 if(buildings.some(b=>b.icon&&!b.icon.visible))throw Error('reset')
 return [buildings.length,icons.length]
 }))
 }
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await browser.close()}
})()
