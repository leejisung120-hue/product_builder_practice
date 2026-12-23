const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
for(const file of ['index.html','en.html']){
 const page=await browser.newPage({viewport:{width:file==='index.html'?1100:360,height:710}})
 page.setDefaultTimeout(8000)
 page.on('pageerror',e=>console.log('error',e.message.slice(0,140)))
 page.on('response',r=>{if(r.url().includes('/embed.js')||r.url().includes('disqus.com/embed/comments'))console.log(r.status(),r.url().split('?')[0])})
 const url=process.argv[2]?process.argv[2]+file:require('url').pathToFileURL(require('path').resolve(file)).href
 await page.goto(url+'#play',{waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>window.resumeCity)
 console.log(file,await page.evaluate(()=>[commentsPanel.open,$('#commentsOpen').getBoundingClientRect().left,$('#reset').getBoundingClientRect().right,innerWidth]))
 await page.click('#commentsOpen')
 assert.ok(await page.isVisible('#commentsPanel'))
 await page.keyboard.press('m')
 assert.equal(await page.evaluate(()=>mode),0)
 await page.waitForFunction(()=>!threadState.textContent||!threadScript,null,{timeout:20000})
 console.log(await page.evaluate(()=>[threadState.textContent,threadRoot.querySelectorAll('iframe').length]))
 let frame=page.frames().find(f=>f.url().includes('disqus.com/embed/comments'))
 if(frame)console.log((await frame.locator('body').innerText()).slice(0,140))
 await page.click('#commentsClose')
 await page.click('#commentsOpen')
 assert.equal(await page.locator('script[src*="disqus.com/embed.js"]').count(),1)
 await page.keyboard.press('Escape')
 await page.close()
}
}finally{await browser.close()}
})()
