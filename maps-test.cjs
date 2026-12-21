const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1100,height:650}})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
await page.click('#theme')
for(let i of [11,12,13,14]){
 await page.selectOption('#city',String(i))
 await page.waitForTimeout(160)
 await page.screenshot({path:'map'+i+'.jpg'})
 console.log(await page.evaluate(()=>{
 let minimum=Infinity
 for(let s=0;s<3;s++)for(let t=0;t<75;t++){
 const p=fleetPoint(s,t);minimum=Math.min(minimum,waterDistance(cityId,p.x,p.z))
 }
 if(minimum<1||buildings.some(b=>!Number.isFinite(b.h))||!cars.count)throw Error('map error')
 const b=buildings.find(b=>b.icon)
 split(b)
 if(!b.mass||b.icon.visible)throw Error('landmark split failed')
 let mass=b.mass
 reset()
 if(!buildings.find(b=>b.icon).icon.visible)throw Error('reset failed')
 return [cityId,buildings.length,minimum,rooftop.count,mass]
 }))
}
await page.click('#language')
const options=await page.locator('#city option').allTextContents()
console.log(options.slice(11,15));assert.ok(options.length>=15)
await page.selectOption('#city','11')
await page.click('#theme')
await page.waitForTimeout(200)
await page.screenshot({path:'daegunight.jpg'})
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
