const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage({viewport:{width:392,height:850},reducedMotion:'reduce'})
  await p.addInitScript(()=>window.requestAnimationFrame=f=>window.step=f)
  await p.goto(require('url').pathToFileURL(__dirname+'/../index.html').href)
  await p.evaluate(()=>{
   const id=s=>document.getElementById(s)
   id('play').click();id('levels').children[9].click()
   window.t=performance.now()
   for(let i=0;i<500;i++){
    if(i%8===0)document.querySelectorAll('#queue .piece:enabled').forEach(el=>el.click())
    if(i%33===0)window.onkeydown({key:'ArrowUp'})
    step(t+=50)
    if(document.querySelector('.guarded')){
     if(id('bossPanel').getBoundingClientRect().bottom>id('telemetry').getBoundingClientRect().top)throw Error('HUD overlap')
     return
    }
   }
   throw Error('Shield not active')
  })
  await p.screenshot({path:__dirname+'/shield.png'})
  await p.mouse.move(120,300);await p.mouse.down();await p.mouse.move(260,300,{steps:4});await p.mouse.up()
  await p.evaluate(()=>step(t+=50))
  assert.equal(await p.locator('.guarded').count(),0)
  assert.match(await p.innerText('#bossName'),/PHASE 2/)
  console.log('Boss shield break, phase and status layout OK')
 }finally{await b.close()}
})()
