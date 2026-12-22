const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1200,height:720}})
 page.setDefaultTimeout(7000)
 const errors=[]
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await page.click('nav button:nth-child(10)')
 await page.click('#catalogButton')
 for(let i=0;i<12;i++){
 await page.evaluate(i=>{showEntry(i);drawPreview(1350)},i)
 await page.locator('#portrait').screenshot({path:'ink'+i+'.jpg'})
 }
 await page.evaluate(()=>book.close())
 for(let i=0;i<12;i++){
 await page.evaluate(i=>{
 menu.value=i;summon(V(0,0,0))
 let a=beast
 if(!a.illustration)throw Error('missing art')
 for(let n=0;n<23;n++)animateMonster(a,.05,null)
 enterBeast();manualAttack('fist')
 for(let n=0;n<10;n++){drive.clock+=.05;animateMonster(a,.05,drive)}
 injure(a,a.body.getWorldPosition(V()),12)
 leaveBeast()
 },i)
 }
 console.log('12 previews and combat poses OK')
 await page.click('#reset')
 for(let k of ['tank','howitzer','rocket','heli','jet','drone','ship']){
 await page.selectOption('#helm',k)
 console.log(k,await page.evaluate(()=>{
 let v=vehicle,p=v.unit.position.clone()
 keys.KeyW=1;keys.KeyZ=1
 for(let i=0;i<14;i++)vehicleFrame(.07)
 clearInput()
 if(!Number.isFinite(v.unit.position.y)||p.distanceTo(v.unit.position)<1)throw Error('movement')
 pointer.set(0,0);vehicleShoot()
 let shots=v.fire.length
 if(!shots)throw Error('fire')
 for(let j=0;j<70;j++)vehicleFrame(.07)
 if(v.fire.length)throw Error('cleanup')
 if(!aux.hidden){auxiliary();vehicleShoot();if(!v.altFire||!v.fire.length)throw Error('secondary')}
 return shots
 }))
 await page.keyboard.press('Escape')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
