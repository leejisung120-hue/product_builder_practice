const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:1280,height:768}})
 page.setDefaultTimeout(6000)
 const errors=[]
 page.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 const snap=async name=>{await page.waitForTimeout(140);await page.screenshot({path:process.argv[2]+name+'.jpg'})}
 for(let k of [1,11,23,0]){
 await page.selectOption('#city',String(k));await snap('dark'+k)
 }
 if(process.argv[2]==='before')return
 for(let light of [0,1]){
 if(light)await page.click('#theme')
 for(let i=1;i<6;i++){await page.selectOption('#portViews',String(i));await snap('palace'+light+i)}
 }
 console.log(await page.evaluate(()=>{
 let icons=buildings.filter(b=>b.icon)
 if(icons.length<3)throw Error('icons missing')
 for(let b of icons){split(b);if(!b.mass)throw Error('split')}
 reset()
 if(!buildings.filter(b=>b.icon).every(b=>b.icon.visible))throw Error('reset')
 return icons.length
 }))
 await page.click('#language')
 console.log(await page.locator('#portViews option').allTextContents())
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
