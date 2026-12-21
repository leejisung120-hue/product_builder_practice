const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1200,height:720}})
page.setDefaultTimeout(6500)
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const open=f=>page.goto(require('url').pathToFileURL(require('path').resolve(f)).href)
async function fingerprint(){
 return page.evaluate(()=>cities.map((_,i)=>{
 if(i===11)return null
 city.value=i;reset()
 let sum=2166136261
 function digest(x){sum=Math.imul(sum^Math.round(x*1000),16777619)>>>0}
 for(const b of buildings)for(const n of [b.x,b.z,b.h,b.w,b.d,b.design])digest(n)
 for(const n of soil)digest(n)
 for(const n of hydroMask.image.data)digest(n)
 return [buildings.length,traffic.length,rooftop.count,alt,pitch,yaw,sum]
 }))
}
let previous
if(process.argv[2]){await open(process.argv[2]);previous=await fingerprint()}
await open('index.html')
await page.selectOption('#city','11')
await page.click('#theme')
for(let i=0;i<7;i++){
 if(i)await page.selectOption('#daeguViews',String(i))
 await page.waitForTimeout(140)
 await page.screenshot({path:'dg'+i+'.jpg'})
}
await page.click('#theme')
await page.selectOption('#daeguViews','0')
await page.waitForTimeout(130)
await page.screenshot({path:'dg7.jpg'})
console.log(await page.evaluate(()=>{
 let icons=buildings.filter(b=>b.icon)
 for(let b of icons){split(b);if(!b.mass)throw Error('empty landmark')}
 let result=[icons.length,buildings.length,rooftop.count]
 reset()
 if(!buildings.filter(b=>b.icon).every(b=>b.icon.visible))throw Error('reset')
 return result
}))
if(previous){assert.deepEqual(await fingerprint(),previous);console.log('14 maps identical')}
await page.selectOption('#city','0')
assert.equal(await page.locator('#daeguViews').count(),0)
await page.click('#language')
await page.selectOption('#city','11')
console.log(await page.locator('#daeguViews option').allTextContents())
assert.deepEqual(errors,[])
}finally{await browser.close()}
})()
