const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({viewport:{width:1100,height:650}})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){if(!errors.length)console.log(m.text().slice(-950));errors.push(m.text())}})
 await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.screenshot({path:'skyline.jpg'})
 await p.click('#theme',{timeout:5000})
 await p.screenshot({path:'sunlit.jpg'})
 for(let i=0;i<await p.locator('#city option').count();i++){
 const info=await p.evaluate(i=>{
 city.value=i;reset()
 let b=buildings.filter(b=>b.trim?.length&&b.h>22&&b.h<90).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z))[0]
 pos.set(b.x,0,b.z);alt=86;pitch=.46;yaw=.38
 const overflow=buildings.filter(b=>b.plan&&[b.i,...b.extras].some(j=>j>=b.group.instanceMatrix.count)).length
 window.subject=b
 return [i,rooftop.count,overflow]
 },i)
 console.log(info)
 assert.equal(info[2],0)
 if(i<4)await p.screenshot({path:'blocks'+i+'.jpg'})
 const ok=await p.evaluate(()=>{
 let b=window.subject;split(b)
 const cells=b.cells.filter(a=>a.live)
 const attached=cells.reduce((n,c)=>n+(c.trim?.length||0),0)
 for(let a of cells){let m=new T.Matrix4();a.batch.getMatrixAt(a.id,m);wallMatrix(a,m)}
 renderWorld()
 const c=cells.find(c=>c.trim?.length)
 const id=c.trim[0].id,m=new T.Matrix4()
 rooftop.getMatrixAt(id,m);const y=m.elements[13]
 c.batch.getMatrixAt(c.id,m);m.elements[13]+=8;wallMatrix(c,m)
 rooftop.getMatrixAt(id,m)
 if(Math.abs(m.elements[13]-y-8)>.01)return false
 removeCell(b,c);rooftop.getMatrixAt(id,m)
 return attached===b.trim.length&&m.elements[13]<-400
 })
 assert.ok(ok)
 if(!i)await p.screenshot({path:'splitblocks.jpg'})
 if(errors.length)throw Error('render error')
 }
 await p.click('#language')
 await p.waitForFunction(()=>typeof rooftop!=='undefined'&&rooftop.count>0)
 assert.equal(errors.length,0)
 }finally{await browser.close()}
})()
