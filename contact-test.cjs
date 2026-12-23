const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 page.setDefaultTimeout(5000)
 let sent=0,errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.context().setOffline(true)
 await page.addInitScript(()=>{
 window.mockPosts=0
 window.fetch=async(url,options)=>{
 if(url!=='https://formspree.io/f/meakrpjo'||options.method!=='POST'||options.body.get('email')!=='test@example.org')throw Error('Unexpected request')
 return new Response('{}',{status:++window.mockPosts===1?500:200})
 }
 })
 for(const file of ['index.html','en.html']){
 await page.setViewportSize({width:file==='index.html'?1100:360,height:680})
 await page.goto(require('url').pathToFileURL(require('path').resolve(file)).href)
 if(file==='en.html')await page.click('#theme')
 await page.click('#contactOpen')
 assert.ok(await page.evaluate(()=>document.querySelector('#reset').getBoundingClientRect().right<=innerWidth))
 await page.fill('#contact input[name=name]','Test')
 await page.fill('#contact input[name=email]','invalid')
 await page.fill('#contact textarea','partnership')
 await page.click('#contactSend')
 assert.equal(await page.evaluate(()=>window.mockPosts),0)
 await page.fill('#contact input[name=email]','test@example.org')
 await page.click('#contactSend')
 await page.waitForFunction(()=>!document.querySelector('#contactSend').disabled)
 assert.equal(await page.inputValue('#contact textarea'),'partnership')
 await page.click('#contactSend')
 await page.waitForFunction(()=>!document.querySelector('#contactSend').disabled)
 assert.equal(await page.inputValue('#contact textarea'),'')
 sent+=await page.evaluate(()=>window.mockPosts);console.log(file,await page.textContent('#contactStatus'))
 await page.keyboard.press('Escape')
 assert.equal(await page.isVisible('#contact'),false)
 }
 assert.equal(sent,4);assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
