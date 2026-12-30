const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('fs')
const file=path=>require('url').pathToFileURL(require('path').resolve(path)).href
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:800}})
 const urls=new Set(),titles=new Set(),descriptions=new Set(),alts=[]
 for(const path of ['index.html','en.html','guide/index.html','guide-en/index.html']){
 await p.goto(file(path))
 assert.equal(await p.locator('#shareLinks a[target="_blank"] img[alt]').count(),path==='index.html'?21:0)
 assert(await p.evaluate(()=>{
 const records=[...document.querySelectorAll('script[type="application/ld+json"]')].map(n=>JSON.parse(n.textContent))
 if(document.querySelector('#cities')){
 const links=[...document.querySelectorAll('#cities li a')]
 const items=records[0].mainEntity.itemListElement
 return links.length===28&&items.length===28&&items.every((row,i)=>links[i].hash==='#play-'+i+'-0'&&links[i].textContent.startsWith(row.name)&&links[i].textContent.endsWith(row.description))
 }
 const details=[...document.querySelectorAll('#help details')]
 const faq=records.find(r=>r['@type']==='FAQPage').mainEntity
 return details.length===faq.length&&faq.every((q,i)=>details[i].querySelector('summary').textContent===q.name&&details[i].querySelector('p').textContent===q.acceptedAnswer.text)
 }))
 const data=await p.evaluate(()=>{
 const one=s=>document.querySelector(s)
 return [one('link[rel=canonical]').href,document.title,one('meta[name=description]').content,
 JSON.parse(one('script[type="application/ld+json"]').textContent).url,
 [...document.querySelectorAll('link[hreflang]')].map(a=>a.href),document.documentElement.scrollWidth<=innerWidth,
 [...document.images].every(i=>i.alt),one('meta[name=robots]').content]})
 const [url,title,desc,schema,refs,fits,images,robots]=data
 console.log(path,data.slice(5))
 assert.equal(schema,url);assert.equal(refs.length,3);alts.push(...refs)
 assert(fits&&images&&!robots.includes('noindex'));assert(await p.isVisible('h1'))
 assert.equal(await p.locator('h1').count(),1)
 urls.add(url);titles.add(title);descriptions.add(desc)
 }
 assert(alts.every(u=>urls.has(u)))
 assert.equal(titles.size,4);assert.equal(descriptions.size,4)
 assert.deepEqual([...urls],Array.from(fs.readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]))
 const game=await browser.newPage()
 await game.route(/^https?:/,r=>r.abort())
 for(const width of [375,850,1440]){
 await game.setViewportSize({width,height:850})
 for(const path of ['index.html','en.html','guide/index.html','guide-en/index.html']){
 await game.goto(file(path)+'#home')
 if(path==='index.html'){
 assert.equal(await game.locator('#shareLinks a:visible').count(),5)
 await game.click('#moreShare')
 assert.equal(await game.locator('#shareLinks a:visible').count(),21)
 }
 const sizes=await game.evaluate(async()=>{
 const keyword=document.documentElement.lang==='ko'?'도시 파괴':'city destruction'
 for(const text of [document.title,document.querySelector('meta[name=description]').content,Array.from(document.querySelectorAll('h1,h2'),n=>n.textContent).join(' ')])
 if(!text.toLowerCase().includes(keyword))throw Error('Missing topic')
 return Promise.all(Array.from(document.images,async img=>{
 if(img.closest('#shareLinks')){
 const {width,height}=img.getBoundingClientRect()
 if(width!==32||height!==32||!img.src.endsWith('.svg'))throw Error(img.src)
 return 'share'
 }
 img.loading='eager';await img.decode()
 const {width:w,height:h}=img.getBoundingClientRect()
 if(!img.currentSrc.endsWith('.webp')||!w||Math.abs(w/h-16/9)>.01)throw Error(img.currentSrc+' '+w+'x'+h)
 return img.currentSrc.split('-').pop()}))})
 console.log(path,width,sizes.join(' '))
 }}
 for(const dir of ['guide','guide-en']){
 await game.goto(file(dir+'/index.html'))
 await game.click('#map-27 a')
 await game.waitForFunction(()=>window.resumeCity&&cityId===27&&portViews.value==='0')
 for(const id of [0,11,1]){
 await game.goto(file(dir+'/index.html'))
 await game.click('a[href$="#play-'+id+'-1"]')
 await game.waitForFunction(n=>window.resumeCity&&cityId===n,id,{timeout:12000})
 console.log(dir,id)
 }}
 }finally{await browser.close()}
})()
