const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1200,height:720}})
 page.setDefaultTimeout(7000)
 const errors=[]
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await page.click('#theme')
 for(let i=21;i<27;i++){
 await page.selectOption('#city',String(i))
 for(let j=0;j<(i===26?8:7);j++){
 if(j)await page.selectOption('#portViews',String(j))
 await page.waitForTimeout(110)
 await page.screenshot({path:'world'+i+j+'.jpg'})
 }
 console.log(await page.evaluate(()=>{
 let icons=buildings.filter(b=>b.icon)
 if(rooftop.count===rooftop.instanceMatrix.count)throw Error("trim limit")
 if(buildings.some(b=>!Number.isFinite(b.h)||b.i>=b.group.instanceMatrix.count)||!traffic.length)throw Error('map geometry')
 for(let b of icons){split(b);if(!b.mass)throw Error('landmark')}
 for(let s=0;s<3;s++)for(let t=0;t<80;t++){
 let p=fleetPoint(s,t);if(waterDistance(cityId,p.x,p.z)<1)throw Error('dry fleet')
 }
 reset()
 if(!buildings.filter(b=>b.icon).every(b=>b.icon.visible))throw Error('reset')
 return [cityId,buildings.length,icons.length,traffic.length,rooftop.count]
 }))
 }
await page.selectOption('#rules','war')
 for(let k of [21,22,23,24,25]){
 await page.selectOption('#city',String(k))
 console.log(await page.evaluate(()=>{
 summon(V(0,0,70))
 let a=pack[0],hp=a.hp,seen=new Set(),hits=new Set()
 a.life=15
 for(let j=0;j<90;j++){
 warStep(.07)
 for(let r of rounds){
 if(!Number.isFinite(r.g.position.x+r.g.position.y+r.g.position.z))throw Error('trajectory')
 if(r.v){seen.add(r.v);if(r.age+.07>=r.duration)hits.add(r.v)}
 }
 for(let u of troops.filter(u=>u.kind==='ship'&&u.g.visible))if(waterDistance(cityId,u.g.position.x,u.g.position.z)<0)throw Error('stranded')
 }
 if(seen.size!==6||hits.size!==6||a.hp>=hp)throw Error([cityId,hp,a.hp,[...seen],[...hits]].join('/'))
 reset()
 if(rounds.length||troops.some(u=>u.g.visible))throw Error('cleanup')
 return [cityId,seen.size,hits.size,hp-a.hp]
 }))
 }
 await page.selectOption('#rules',await page.locator('#rules option').first().getAttribute('value'))

 await page.click('#language')
 await page.click('#theme')
 for(let i=21;i<27;i++){
 await page.selectOption('#city',String(i))
 console.log(await page.locator('#portViews option').allTextContents())
 await page.waitForTimeout(120)
 await page.screenshot({path:'world'+i+'n.jpg'})
 }
 await page.selectOption('#city','11')
 assert.equal(await page.locator('#portViews').count(),0)
 assert.equal(await page.locator('#daeguViews option').count(),7)
 assert.deepEqual(errors,[])
}finally{await browser.close()}})()
