const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:392,height:850},hasTouch:true})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>{throw e})
 await p.goto(require('url').pathToFileURL(__dirname+'/../index.html').href)
 await p.evaluate(()=>document.getElementById('play').click())
 const snap=async n=>{await p.waitForTimeout(230);await p.screenshot({path:__dirname+'/nova'+n+'.png'})}
 const jump=async i=>{await p.tap('#level');await p.tap('#levels [value="'+i+'"]')}
 await snap(1)
 await jump(14)
 const count=()=>p.locator('.piece').count()
 const before=await count()
 await p.touchscreen.tap(196,645);await snap('Wait')
 await p.touchscreen.tap(196,645);assert.equal(await count(),before-1)
 await p.touchscreen.tap(260,645);await p.waitForTimeout(240)
 await p.touchscreen.tap(196,645);assert.equal(await count(),before-4)
 await snap('Play')
 await jump(19);await snap(19)
 await p.tap('#extra');await p.tap('.piece:enabled')
 await p.tap('#lift');await p.tap('#liftTargets button')
 await p.tap('#magnet');await p.tap('#cancel')
 await p.tap('#wand');await p.tap('#shuffle')
 await p.tap('#vacuum');await p.tap('#stopVacuum')
 await snap('Boost')
 await jump(38)
 assert.equal(await p.locator('#slots i').count(),3)
 await p.tap('#extra')
 assert.equal(await p.locator('#slots i').count(),4)
 assert.ok(await p.isDisabled('#extra'))
 await snap('Hard')
 const icons=await p.evaluate(async()=>{
 let out=[]
 for(let i=1;i<=40;i++){
 document.querySelector('#levels').children[i-1].click()
 const im=document.querySelector('[aria-current=step]')
 await im.decode()
 if(im.naturalWidth!==112)throw Error('broken '+i)
 out.push([im.src,document.querySelector('#mission').textContent])
 }
 return out
 })
 await p.setViewportSize({width:900,height:1440})
 await p.evaluate(list=>{
 document.body.insertAdjacentHTML('beforeend','<section style="position:fixed;inset:0;z-index:100;background:#060e21;display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:10px">'+list.map(([src,n],i)=>'<div style="text-align:center;background:#142744;border-radius:14px;height:167px;font:600 14px Arial;color:#e2f4ff"><img style="display:block;margin:10px auto" src="'+src+'">'+(i+1)+' · '+n+'</div>').join('')+'</section>')
 },icons)
 await snap('List')
 console.log('NOVA checks passed')
 }finally{await b.close()}
})()
