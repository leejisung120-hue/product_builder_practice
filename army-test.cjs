const {chromium}=require('playwright-core');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:1100,height:650}})
const assert=require('node:assert/strict'),errors=[];page.on('pageerror',e=>errors.push(e.message))
await page.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)



page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})


await page.waitForFunction(()=>ambienceReady,null,{timeout:9000})

console.log(await page.evaluate(()=>Object.keys(cityTracks)))
await page.selectOption('#rules','war')
for(let n of [1,3,5,6]){
console.log(await page.evaluate(n=>{
reset();$('#breed').value='auto'
for(let i=0;i<n;i++)summon(V((i-1)*115,0,100))
let elapsed=0
for(;elapsed<100&&pack.length&&battle&&troops.slice(0,battle.deployed).some(u=>!u.dead);elapsed+=.08){
 rampage(.08);salvoStep(.08);showStep(.08);advanceStructures(.08);warStep(.08);physics(.08);atmosphere(.08)
 for(let e of effects)dispose(e.o);effects=[]
}
return [n,elapsed,pack.length,troops.filter(u=>u.dead).length,$('#battle').textContent]
},n))
}
console.log(await page.evaluate(()=>{
 reset();menu.value=0;summon(V(0,0,50))
 for(let i=0;i<48;i++){rampage(.08);warStep(.08);atmosphere(.08)}
 return troops.filter(u=>u.g.visible).map(u=>u.kind)
}))
await page.screenshot({path:'front.jpg'})
await page.selectOption('#rules','free')
assert.deepEqual(await page.evaluate(()=>[war,battle,rounds.length,counterShots.length,wrecks.length,pack.length,troops.filter(u=>u.g.visible).length]),[false,null,0,0,0,0,0])
await page.click('#language')
await page.selectOption('#rules','war')
const results=await page.evaluate(()=>{
 menu.value=15;summon(V(0,0,0))
 const seen=new Set()
 for(let j=0;j<76;j++){
 rampage(.06);warStep(.06)
 for(let r of rounds)if(r.rocket||r.gun)seen.add(r.rocket?'rocket':'gun')
 }
 const drone=troops.find(u=>u.kind==='drone')
 defeatUnit(drone,beast)
 const height=drone.g.position.y
 battleEffects(.1)
 return [seen.size,drone.g.position.y<height,$('#battle').textContent]
})
console.log(results)
assert.equal(results[0],2);assert.equal(results[1],true);assert.match(results[2],/Howitzers.*MLRS.*Drones/)
assert.deepEqual(errors,[])
}finally{await browser.close()}})()
