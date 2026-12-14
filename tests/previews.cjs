// Capture the live models without UI, shadows, or background imagery.
const {chromium}=require('playwright-core')
const fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:392,height:850}})
  page.on("pageerror",console.error)
  await page.addInitScript(()=>window.requestAnimationFrame=()=>{})
  await page.goto(require('url').pathToFileURL(__dirname+'/../index.html').href)
 await page.evaluate(()=>document.getElementById('play').click())
  const thumbs=await page.evaluate(()=>{
   const result=[]
   for(let level=1;level<=40;level++){
    document.querySelector('#levels button[value="'+level+'"]').click()
    const source=document.querySelector('#board canvas')
    const a=document.createElement('canvas')
    a.width=source.width;a.height=source.height
    const ctx=a.getContext('2d')
    ctx.drawImage(source,0,0)
    const rgba=ctx.getImageData(0,0,a.width,a.height).data
    let l=a.width,r=0,t=a.height,b=0
    for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
     if(rgba[(y*a.width+x)*4+3]<64)continue
     l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y)
    }
    if(r<=l||b<=t)throw Error('Missing model '+level)
    const tile=document.createElement('canvas');tile.width=tile.height=112
    const c=tile.getContext('2d');c.imageSmoothingQuality='high'
    const scale=106/Math.max(r-l,b-t)
    c.drawImage(a,l,t,r-l,b-t,56-(r-l)*scale/2,56-(b-t)*scale/2,(r-l)*scale,(b-t)*scale)
    result.push(tile.toDataURL('image/webp',.97))
   }
   return result
  })
  fs.writeFileSync(__dirname+'/../src/thumbs.json',JSON.stringify(thumbs))
  console.log(thumbs.map(x=>x.length))
 }finally{await browser.close()}
})()
