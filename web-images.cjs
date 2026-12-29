const fs=require('fs')
const dir='media-v1',widths=[400,640,800,1120,1440]
function attrs(name,layout){
 const prefix=(layout==='guide'?'../':'')+dir+'/'+name+'-'
 const sizes={guide:'(max-width: 909px) 88vw, 800px',hero:'(max-width: 740px) 100vw, 76vw',card:'(max-width: 740px) 89vw, (max-width: 930px) 38vw, (max-width: 1370px) calc(29.67vw - 14px), 394px'}
 return `src="${prefix}${layout==='hero'?1440:800}.webp" srcset="${widths.map(w=>prefix+w+'.webp '+w+'w').join(', ')}" sizes="${sizes[layout]}"`
}
module.exports={attrs,dir}
// Regenerate only when source captures change. Bump dir and _headers for immutable assets.
if(require.main===module)(async()=>{
 const browser=await require('playwright-core').chromium.launch({channel:'msedge',headless:true})
 try{
 const page=await browser.newPage()
 fs.mkdirSync(dir,{recursive:true})
 for(const name of ['eclipse','palace','daegu','harbor']){
 const src=fs.readFileSync('field-'+name+'.jpg')
 const outputs=await page.evaluate(async({data,widths})=>{
 const img=new Image()
 img.src='data:image/jpeg;base64,'+data
 await img.decode()
 if(img.width!==1440||img.height!==810)throw Error('Check dimensions '+img.width+'x'+img.height)
 return widths.map(w=>{
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=w*9/16
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(img,0,0,w,canvas.height)
 return canvas.toDataURL('image/webp',.82).split(',')[1]})
 },{data:src.toString('base64'),widths})
 const sizes=outputs.map((s,i)=>{
 const data=Buffer.from(s,'base64')
 fs.writeFileSync(dir+'/'+name+'-'+widths[i]+'.webp',data)
 return data.length})
 console.log(name,src.length,sizes)
 }
 }finally{await browser.close()}
})()
