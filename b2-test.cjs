const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1120,height:680}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 await page.route(/^https?:/,r=>r.abort())
 for(const f of ['index.html','en.html']){
 await page.goto(require('url').pathToFileURL(require('path').resolve(f)).href)
 await page.waitForFunction(()=>window.resumeCity)
 if(f==='index.html')await page.click('#theme')
 await page.selectOption('#helm','b2')
 await page.waitForFunction(()=>vehicle?.key==='b2'&&vehicle.elapsed>.1)
 const pos=()=>page.evaluate(()=>vehicle.unit.position.toArray())
 const initial=await pos()
 await page.screenshot({path:'b2-'+f+'.jpg'})
 assert.deepEqual(await pos(),initial)
 await page.keyboard.press('v')
 assert(await page.evaluate(()=>vehicle.down))
 await page.mouse.move(100,240)
 assert(await page.evaluate(()=>{
 vehicleShoot();vehicleRounds(vehicle,.02)
 const r=vehicle.fire[0]
 return r.q.x===vehicle.unit.position.x&&r.q.z===vehicle.unit.position.z
 }))
 await page.keyboard.press('v')
 await page.waitForFunction(()=>blasts.length===1&&blasts[0].age>.55,null,{timeout:30000})
 assert.deepEqual(await page.evaluate(()=>[blasts[0].scale,vehicle.cd>0,vehicle.fire.length]),[.58,true,0])
 await page.screenshot({path:'b2-drop-'+f+'.jpg'})
 await page.keyboard.press('Space')
 assert.deepEqual(await page.evaluate(()=>[vehicle.mode,vehicle.cd>0]),[1,true])
 const result=await page.evaluate(()=>{
 const v=vehicle
 v.cd=0;pointer.set(0,0);vehicleShoot()
 const r=v.fire[0]
 auxiliary()
 vehicleRounds(v,1.21)
 const before=elevation(r.q.x,r.q.z)
 vehicleRounds(v,.4)
 return [r.buried,elevation(r.q.x,r.q.z)<before,v.fire.length,v.mode,blasts.length]
 })
 assert.deepEqual(result,[true,true,0,2,1])
 assert.deepEqual(await page.evaluate(()=>{
 vehicle.cd=0;vehicleShoot()
 const rounds=[...vehicle.fire]
 for(let j=0;j<12;j++){
 vehicle.unit.position.z-=8
 vehicleRounds(vehicle,.095)
 }
 const n=new Set(rounds.map(r=>[r.q.x,r.q.z].join(','))).size
 auxiliary()
 return [vehicle.fire.length,n,vehicle.mode]
 }),[12,12,0])
 await page.waitForFunction(()=>vehicle.fire.length===0)
 assert.equal(await page.evaluate(()=>blasts.length<=1),true)
 await page.click('#aux')
 assert.equal(await page.evaluate(()=>vehicle.mode),1)
 await page.selectOption('#helm','bomber')
 assert.equal(await page.evaluate(()=>{vehicleShoot();return vehicle.fire.length}),6)
 assert.deepEqual(await page.evaluate(()=>{reset();detonate(V());const a=blasts[0].scale;reset();return [a,blasts.length,!!vehicle]}),[1,0,false])
 assert.deepEqual(errors,[])
 console.log(f,'OK')
 }
 }finally{await browser.close()}
})()
