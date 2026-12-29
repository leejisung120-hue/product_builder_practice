const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1400,height:900}})
 p.setDefaultTimeout(7000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 await p.route('https://site.test/**',route=>{
 const path=new URL(route.request().url()).pathname.slice(1)||'index.html'
 return /^(city-runtime.js|game.js|game-en.js|index.html|en.html|media-v1\/[a-z]+-\d+\.webp)$/.test(path)?route.fulfill({path}):route.abort()
 })
 for(let lang of ['','en.html']){
 await p.goto('https://site.test/'+lang)
 assert(await p.isVisible('#field'))
 assert(await p.evaluate(()=>typeof THREE==='undefined'))
 await p.screenshot({path:lang?'landing-en.jpg':'landing-ko.jpg'})
 await p.click('#fieldContact');await p.click('#contactClose')
 await p.click('.go')
 await p.waitForFunction(()=>window.resumeCity)
 await p.click('#guideLink')
 await p.click('a[href="#play-11-1"]')
 await p.waitForFunction(()=>cityId===11&&daeguViews.value==='1')
 await p.setViewportSize({width:375,height:812})
 await p.screenshot({path:'phone-game.jpg'})
 await p.click('#guideLink')
 await p.click('a[href="#home"].brand')
 await p.screenshot({path:'phone-home.jpg'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 console.log('Web entry, game, guide, routes, contact and mobile OK')
 }finally{await browser.close()}
})()
