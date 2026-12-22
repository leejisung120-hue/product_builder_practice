const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1200,height:720}})
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await page.selectOption('#city','26')
 await page.selectOption('#rules','war')
 await page.selectOption('#helm','tank')
 let start=await page.evaluate(()=>vehicle.orbit)
 await page.mouse.move(560,360)
 await page.mouse.down({button:'right'})
 await page.mouse.move(630,390,{steps:4})
 await page.mouse.up({button:'right'})
 assert(await page.evaluate(()=>vehicle.orbit)<start)
 console.log(await page.evaluate(()=>{
 for(let option of Array.from(helm.options).slice(1)){
 board(option.value)
 vehicleFrame(.016)
 let look=cam.quaternion.clone()
 for(let code of ['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE']){
 keys[code]=1
 for(let i=0;i<8;i++)vehicleFrame(.04)
 keys[code]=0
 if(look.angleTo(cam.quaternion)>.0001)throw Error('view changed '+option.value+code)
 }
 }
 return 'Mouse drag and independent camera OK'
 }))
 console.log(await page.evaluate(()=>{
 function check(x,s){if(!x)throw Error(s)}
 reset();menu.value='0';summon(V(0,0,0));beast.life=4
 board('tank')
 for(let j=0;j<500&&vehicle;j++){
 vehicleFrame(.05);threatenPilot(.05);battleEffects(.05)
 if(j===85)check(vehicle&&vehicle.hp<vehicle.maxHp,'no hit')
 }
 check(!vehicle&&!defenseLost,'player defeat')
 board('carrier');auxiliary();vehicleFrame(.05)
 vehicle.threat=0;threatenPilot(.05)
 check(counterShots.some(r=>r.u.g===vehicle.fighter),'fighter not targeted')
 auxiliary();battleEffects(.05);check(!counterShots.length,'stale shot')
 board('sub');auxiliary();vehicleFrame(.05)
 for(let u of troops.slice(0,battle.deployed))u.dead=true
 warStep(.05)
 check(defenseLost&&vehicle.key==="sub"&&!jet.visible&&!helm.disabled,'collapse')
 board('tank');select(6);summon(V(80,0,60));warStep(.05)
 check(vehicle.key==="tank"&&mode===6&&defenseLost&&battle.deployed===10,'solo combat')
 return $('#battle').textContent
 }))
 await page.waitForFunction(()=>$('#battle').getBoundingClientRect().top>$('aside').getBoundingClientRect().bottom)
 await page.screenshot({path:'defeated.jpg'})
 await page.click('#reset')
 assert(await page.evaluate(()=>!defenseLost&&!helm.disabled&&jet.visible))
 await page.selectOption('#rules','free')
 await page.evaluate(()=>{summon(V(0,0,0));beast.life=3;board('battleship');vehicle.threat=0;threatenPilot(.05);for(let i=0;i<40;i++)battleEffects(.05);if(vehicle.hp===vehicle.maxHp)throw Error('free mode')})
 await page.screenshot({path:'pilot-hp.jpg'})
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
