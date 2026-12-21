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
 for(let i=18;i<21;i++){
 await page.selectOption('#city',String(i))
 for(let j=0;j<5;j++){
 if(j)await page.selectOption('#portViews',String(j))
 await page.waitForTimeout(110)
 await page.screenshot({path:'capital'+i+j+'.jpg'})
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
 await page.click('#language')
 await page.click('#theme')
 for(let i=18;i<21;i++){
 await page.selectOption('#city',String(i))
 console.log(await page.locator('#portViews option').allTextContents())
 await page.waitForTimeout(120)
 await page.screenshot({path:'capital'+i+'n.jpg'})
 }
 await page.selectOption('#city','11')
 assert.equal(await page.locator('#portViews').count(),0)
 assert.equal(await page.locator('#daeguViews option').count(),7)
 assert.deepEqual(errors,[])
}finally{await browser.close()}})()
