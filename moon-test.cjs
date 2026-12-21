const {chromium}=require('playwright-core');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1100,height:650}})
page.on('pageerror',e=>console.log(e.message))
await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)



page.on('console',m=>{if(m.type()==='error')console.log(m.text())})


await page.waitForFunction(()=>ambienceReady,null,{timeout:9000})


await page.keyboard.press('m')
console.log(await page.evaluate(()=>{fire(1);return [mode,nova?.limit]}))
for(let [step,name] of [[.37,'moonfall'],[3.25,'moonblast'],[7.5,'moonlava']]){
 console.log(await page.evaluate(step=>{nova.t=step;novaStep(.01);novaCamera();renderWorld();return [nova?.t,damage,buildings.length,magma?.visible,erased]},step))
 await page.screenshot({path:name+'.jpg'})
}
console.log(await page.evaluate(()=>{novaStep(3);let end=[!!nova,!!magma];reset();return [end,damage,!!magma,earth.visible,erased]}))

for(let id of [1,2]){
console.log(await page.evaluate(id=>{
 city.value=id;reset();select(11);fire(1);novaStep(4.82);novaStep(2.6)
 let a=[cityId,damage/buildings.length,erased,magma.visible,elevation(nova.center.x,nova.center.z)]
 reset()
 return [...a,damage,!!nova,!!magma]
},id))}
}finally{await browser.close()}})()
