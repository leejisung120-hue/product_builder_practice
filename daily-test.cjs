const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1366,height:768}})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>{console.log(e.stack);errors.push(e.message)})
 await p.route('**/*',route=>{
 const u=new URL(route.request().url()),path=u.pathname.slice(1)||'index.html'
 return u.hostname==='site.test'&&/^(city-runtime.js|game.js|game-en.js|index.html|en.html|media-v1\/[a-z]+-\d+\.webp)$/.test(path)?route.fulfill({path}):route.abort()
 })
 for(let lang of ['','en.html']){
 await p.goto('https://site.test/'+lang)
 await p.screenshot({path:lang?'hero-en.jpg':'hero-ko.jpg'})
 await p.click('#dailyLink')
 await p.waitForFunction(()=>window.resumeCity&&dailyRun.active)
 await p.waitForFunction(()=>drive&&beast.t>1.1)
 await p.screenshot({path:lang?'day-en.jpg':'day-ko.jpg'})
 await p.click('#signature')
 await p.evaluate(()=>{
 for(let i=0;i<68;i++){pilot(.08);rampage(.08);dailyRun.step(.08)}
 })
 for(let key of ['j','l']){
 await p.keyboard.press(key)
 await p.evaluate(()=>{for(let i=0;i<26;i++){pilot(.08);rampage(.08);dailyRun.step(.08)}})
 }
 await p.evaluate(()=>{for(let i=0;i<20;i++)dailyRun.step(.08)})
 await p.waitForSelector('#recap[open]')
 await p.screenshot({path:'recap-test.jpg'})
 console.log(await p.evaluate(()=>[document.querySelector('#roundScore').textContent,localStorage.getItem('demolition.daily.v1'),dataLayer.filter(a=>a[0]==='event').map(a=>a[1])]))
 assert.equal(await p.evaluate(()=>dataLayer.filter(a=>a[1]==='challenge_complete').length),1)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('demolition.daily.v1')).streak),lang?2:1)
 await p.click('#retryDay')
 assert(await p.isEnabled('#signature'))
 await p.click('#exitDay')
 assert(await p.evaluate(()=>!dailyRun.active&&!!drive))
 if(!lang)await p.addInitScript(()=>{let now=Date.now;Date.now=()=>now()+86400000})
 await p.setViewportSize({width:390,height:844})
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
