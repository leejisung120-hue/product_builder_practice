const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await page.click('nav button:nth-child(10)')
 await page.selectOption('#breed','18')
 await page.click('#drive')
 await page.screenshot({path:'dragon-pilot.jpg'})
 await page.keyboard.down('w')
 await page.waitForFunction(()=>drive.move===1)
 await page.keyboard.up('w')
 await page.waitForFunction(()=>drive.move===0)
 console.log(await page.evaluate(()=>{
 function check(ok,msg){if(!ok)throw Error(msg)}
 function stationary(a,x,z,id){
 const p=a.root.position
 check(p.x===x&&p.z===z,'drift '+id+' '+[p.x-x,p.z-z])
 }
 let p=beast.root.position,x=p.x,z=p.z
 for(let j=0;j<10;j++){pilot(.05);rampage(.05)}
 stationary(beast,x,z,'release')
 keys.KeyW=1;window.dispatchEvent(new Event('blur'));pilot(.05);stationary(beast,x,z,'blur')
 check(!roaming,'default')
 leaveBeast()
 for(let id=0;id<19;id++){
 menu.value=String(id)
 summon(V(120,0,45))
 let a=beast
 for(let i=0;i<8;i++){rampage(.05);stationary(a,120,45,'spawn '+id)}
 enterBeast()
 setRoaming(true)
 for(let action of ['rush','jump']){
 drive.action='';manualAttack(action)
 for(let j=0;j<21;j++){
 pilot(.078);rampage(.078)
 stationary(a,120,45,'attack '+id+' '+action)
 }
 }
 clearInput();drive.action=''
 keys.KeyD=1;pilot(.05);clearInput()
 let {x,z}=a.root.position
 check(x!==120||z!==45,'no movement '+id)
 pilot(.05);rampage(.05);stationary(a,x,z,'stop '+id)
 setRoaming(false);leaveBeast()
 }
 menu.value='18';summon(V(50,0,0));summon(V(51,0,0))
 for(let i=0;i<4;i++){
 for(let a of pack){a.t=17.52;a.seq=-1}
 rampage(.05)
 }
 stationary(pack[0],50,0,'separation');stationary(pack[1],51,0,'separation')
 setRoaming(true);rampage(.05)
 check(pack[0].root.position.x!==50,'roaming')
 setRoaming(false)
 let q=pack[0].root.position.clone()
 rampage(.05);stationary(pack[0],q.x,q.z,'toggle off')
 return '19 species, manual rush/jump, release, blur, group collision and roaming OK'
 }))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
