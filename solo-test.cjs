const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1260,height:760}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 for(let file of process.argv.slice(2).concat('index.html')){
 await page.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 await page.selectOption('#rules','war')
 console.log(file,await page.evaluate(()=>{
 reset();menu.value='0';summon(V(0,0,50));beast.life=5
 let a=beast
 for(let j=0;j<120;j++)warStep(.05)
 return {damage:a.maxHp-a.hp}
 }))
 }
 console.log(await page.evaluate(()=>{
 function check(ok,msg){if(!ok)throw Error(msg)}
 reset();menu.value='18';summon(V(0,0,50));beast.life=5
 for(let j=0;j<500&&!defenseLost;j++)warStep(.05)
 check(defenseLost&&beast.hp===6000,'immunity '+beast.hp)
 let hp=[]
 for(let k=1;k<=4;k++){
 select(k+11)
 deploySupport(beast.body.getWorldPosition(V()))
 for(let j=0;j<35;j++)stepSupport(.05)
 check(beast.hp<(hp.at(-1)||6000),'weapon '+k)
 hp.push(beast.hp)
 }
 enterBeast()
 for(let action of abilityCodes){
 drive.action='';manualAttack(action)
 for(let f=0;f<=12;f++){drive.clock=f*.08*(action==='special'?5:1);eliteMotion(beast,.05,drive)}
 }
 cancelSummon.click()
 check(!drive&&!pack.length&&defenseLost,'cancel')
 summon(V());summon(V());cancelSummon.click();check(pack.length===1,'single')
 cancelSummon.dispatchEvent(new MouseEvent('click',{shiftKey:true}))
 check(!pack.length,'all')
 check(cities.every((c,i)=>i===11||portTours[i]?.length>=3&&portTours[i].every(v=>v.slice(1).every(Number.isFinite))),'views')
 return {hp,cities:cities.length}
 }))
 assert(await page.isHidden('#catalogButton'))
 await page.click('nav button:nth-child(10)')
 assert(await page.isVisible('#catalogButton'))
 await page.click('nav button:first-child')
 assert(await page.isHidden('#catalogButton'))
 await page.click('nav button:nth-child(10)')
 await page.click('#catalogButton')
 await page.evaluate(()=>showEntry(18))
 await page.waitForTimeout(550)
 await page.screenshot({path:'sovereign.jpg'})
 await page.click('#closeBook')
 await page.goto(require('url').pathToFileURL(require('path').resolve('en.html')).href)
 for(let i=0;i<27;i++){
 await page.evaluate(id=>{
 city.value=String(id);reset()
 let menu=id===11?daeguViews:portViews
 if(!menu.isConnected||menu.options.length<3)throw Error('missing city '+id)
 for(let opt of menu.options){
 menu.value=opt.value;menu.onchange()
 if(!Number.isFinite(pos.x+pos.z+alt+yaw+pitch))throw Error('invalid camera '+id)
 }
 },i)
 }
 console.log('English tours OK')
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
