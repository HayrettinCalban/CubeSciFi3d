// Advance the actual game loop in fixed steps without waiting for GPU presentation.
const {chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:392,height:850}})
  await page.addInitScript(()=>{
   window.requestAnimationFrame=cb=>window.step=cb
   for(const m of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','clear'])WebGL2RenderingContext.prototype[m]=()=>{}
   HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply(fn,el,args){
    const c=Reflect.apply(fn,el,args)
    if(args[0]==='2d')for(const m of ['fillRect','clearRect','stroke','fill','strokeText'])c[m]=()=>{}
    return c
   }})
  })
  await page.goto(require('url').pathToFileURL(__dirname+'/../index.html').href)
 await page.evaluate(()=>document.getElementById('play').click())

  page.on('pageerror',e=>{throw e})

  console.log(await page.evaluate(()=>{
   const $=id=>document.getElementById(id)
   $('music').checked=$('sound').checked=false
   const count=()=>document.querySelectorAll('#queue .piece').length
   let t=performance.now()
   const run=n=>{for(let k=0;k<n;k++){
    if(k%30===0)window.onkeydown({key:'ArrowUp'})
    step(t+=50)
   }}
   const pick=()=>document.querySelector('#queue .piece:enabled').click()
   while(count()>5){pick();run(170)}
   if(count()!==5)throw Error('Expected five still waiting')
   pick()
   run(2)
   if(count()!==4)throw Error('Should wait at four occupied or free slots equal to count')
   for(let i=0;i<500&&count()===4;i++)run(1)
   run(10)
   if(count()!==0)throw Error('Still waiting '+count())
   run(500)
   if($('level').textContent!=='LEVEL 2')throw Error('Auto finish failed')
   return 'Equal counts waited, last four placed automatically and level 2 reached'
  }))
 }finally{await browser.close()}
})()
