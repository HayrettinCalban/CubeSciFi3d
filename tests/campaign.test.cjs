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
  for(let i=1;i<=40;i++){
   const result=await page.evaluate(i=>{
    const $=id=>document.getElementById(id)
    const expectedSlots=i>=31?3:i>=10?4:5
    if($('slots').children.length!==expectedSlots)throw Error('Wrong slot count for '+i)
    window.t??=performance.now()
    $('sound').checked=$('music').checked=false
    let previous=0,barriers=0,shielded=false
    for(let k=0;k<3200;k++){
     if(k%8===0)document.querySelectorAll('#queue .piece:enabled').forEach(b=>b.click())
     if(k%33===0)window.onkeydown({key:'ArrowUp'})
     step(t+=50)
     const on=document.querySelector('main').classList.contains('guarded')
     if(on&&!shielded)barriers++
     shielded=on
     const percent=Number($('clearance').getAttribute('aria-valuenow'))
     if($('percent').textContent!==percent+'%'||percent>100)throw Error('Invalid percentage')
     if($('level').textContent==='LEVEL '+i){
      if(percent<previous)throw Error('Progress decreased')
      previous=percent
     }
     if(!$('unlock').hidden)throw Error('Modal '+i)
     if($('level').textContent==='LEVEL '+(i%40+1)){
      if(barriers!==(i%10===0?i/10:0))throw Error('Boss shields '+i+' / '+barriers)
      if(!$('combo').hidden||Number(localStorage.getItem('orbit_combo'))<5)throw Error('Combo not saved or reset')
      if(previous!==100||percent!==0||$('elapsed').textContent!=='00:00')throw Error('Progress reset')
      if(!(Number(localStorage.getItem('orbit_bestTime'+i))>0))throw Error('Missing time')
      if($('total').textContent!==i+'/40')throw Error('Archive')
      return k/20
     }
     if(!$('blocked').hidden)break
    }
    const msg='stalled '+$('queue').textContent
    $('levels').children[i%40].click()
    return msg
   },i)
   console.log(i,result)
   if(typeof result==='string')throw Error('Stalled '+i)
  }
  await page.reload()
  await page.evaluate(()=>document.getElementById('badges').click())
  if(await page.locator('#medalList .earned').count()!==11)throw Error('Badges: '+await page.locator('#medalList .earned').count())
  console.log('Eleven campaign badges persisted (12th is Daily Voyager)')
 }finally{await browser.close()}
})()
