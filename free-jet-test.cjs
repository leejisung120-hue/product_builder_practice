const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route(/^https?:/,r=>r.abort())
 const state=()=>p.evaluate(()=>[...pos.toArray(),yaw,pitch,...cam.position.toArray(),...jet.position.toArray(),...jet.quaternion.toArray()])
 for(const file of ['index.html','en.html']){
 await p.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 await p.waitForFunction(()=>window.resumeCity&&jet.visible&&!vehicle&&!drive&&!war)
 for(const id of [0,11]){
 await p.selectOption('#city',String(id))
 await p.waitForTimeout(450)
 const initial=await state()
 await p.mouse.move(910,420)
 await p.waitForTimeout(500)
 assert.deepEqual(await state(),initial)
 await p.keyboard.down('w')
 await p.waitForFunction(z=>pos.z!==z,initial[2])
 await p.keyboard.up('w')
 const stop=await state()
 await p.waitForTimeout(480)
 assert.deepEqual(await state(),stop)
 await p.mouse.down({button:'right'})
 await p.mouse.move(770,420)
 await p.mouse.up({button:'right'})
 const turn=await state()
 assert.notEqual(stop[3],turn[3])
 await p.mouse.move(610,425)
 await p.waitForTimeout(400)
 assert.deepEqual(await state(),turn)
 console.log(file,id,'idle, aim, W release and drag release OK')
 }
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
