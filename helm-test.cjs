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
 await page.click('#theme')
 for(let i=0;i<8;i++){
 await page.selectOption('#portViews',String(i))
 await page.screenshot({path:'pyong'+i+'.jpg'})
 }
 await page.selectOption('#portViews','0')
 for(let k of ['carrier','battleship','sub','bomber','strike','flak','tank','howitzer','rocket','heli','jet','drone','ship']){
 await page.selectOption('#helm',k)
 await page.waitForTimeout(110)
 await page.screenshot({path:'helm'+k+'.jpg'})
 if(k==='carrier'){
 await page.evaluate(()=>{let p=vehicle.unit.position.clone();keys.KeyW=1;for(let j=0;j<15;j++)vehicleFrame(.07);if(p.distanceTo(vehicle.unit.position)<1)throw Error('carrier movement');clearInput()})
 }
 if(k==='carrier'||k==='sub')await page.keyboard.press('Space')
 await page.keyboard.down('w')
 console.log(k,await page.evaluate(()=>{
 let v=vehicle,p=v.unit.position.clone()
 for(let i=0;i<43;i++)vehicleFrame(.07)
 if(v.key==='carrier'&&(!v.flying||v.fighter.position.y<200))throw Error('launch')
 if(v.key==='sub'&&v.depth<20)throw Error('dive')
 return [v.unit.position.distanceTo(p),v.depth]
 }))
 await page.keyboard.up('w')
 if(k==='sub'||k==='carrier')await page.screenshot({path:k+'-active.jpg'})
 await page.mouse.click(600,300)
 assert(await page.evaluate(()=>vehicle.fire.length>0))
 await page.evaluate(()=>{for(let i=0;i<65;i++)vehicleFrame(.07);if(vehicle.fire.length)throw Error('rounds')})
 if(k==='carrier'||k==='sub')await page.click('#aux')
 await page.keyboard.press('Escape')
 assert(await page.evaluate(()=>!vehicle&&jet.visible))
 }
 await page.evaluate(()=>{let icons=buildings.filter(b=>b.icon);if(icons.length!==7)throw Error('icons');for(let b of icons){if(!b.mass)split(b);if(!b.mass)throw Error('split')}reset()})
 await page.selectOption('#rules','war')
 await page.evaluate(()=>summon(V(10,0,0)))
 await page.selectOption('#helm','battleship')
 await page.click('#salvo')
 await page.selectOption('#city','0')
 assert(await page.evaluate(()=>!vehicle&&!pack.length&&!roundPool.some(r=>r.g.visible)))
 for(let i=0;i<27;i++){
 await page.selectOption('#city',String(i))
 await page.evaluate(()=>{
 for(let k of ['carrier','battleship','sub','bomber','strike','flak','tank','howitzer','rocket','heli','jet','drone','ship']){
 board(k);vehicleFrame(.04)
 let p=vehicle.unit.position
 if(!Number.isFinite(p.x+p.y+p.z+cam.position.y)||(vehicle.sea&&waterDistance(cityId,p.x,p.z)<=0))throw Error(cityId+' '+k)
 disembark()
 }
 })
 }
 console.log('27 maps OK')
 await page.click('#language')
 await page.selectOption('#city','26')
 console.log(await page.locator('#helm option').allTextContents())
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
