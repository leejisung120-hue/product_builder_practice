const {chromium}=require('playwright-core');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1100,height:650}})
page.on('pageerror',e=>console.log(e.message))
await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)



page.on('console',m=>{if(m.type()==='error')console.log(m.text())})


await page.waitForFunction(()=>ambienceReady,null,{timeout:9000})


console.log(await page.evaluate(()=>{
 reset();menu.value='17';summon(V());let a=beast;war=true;a.life=58;a.t=58
 rampage(.05)
 let height=a.root.position.y-elevation(a.root.position.x,a.root.position.z)
 war=false;reset();menu.value='17';summon(V());a=beast;a.life=54.9;a.t=11.72; summon(V(240,0,80));let other=beast;other.t=11.72
 rampage(.05);let before=sequences.length
 fortressShell(a,V(),V(),30,false);fortressShell(other,V(),V(),30,false)
 rampage(.1);showStep(.1)
 let cancelled=sequences.length===1&&sequences[0].a===other&&fortressShots.length===1&&fortressShots[0].owner===other
 for(let j=0;j<22;j++){rampage(.05);showStep(.05);salvoStep(.05)}
 if(height!==0||before!==2||!cancelled||pack.length!==1||sequences.length!==1)throw Error(JSON.stringify({height,before,cancelled,remaining:pack.length,after:sequences.length}))
 return {height,before,after:sequences.length,remaining:pack.length}
}))
}finally{await browser.close()}})()
