const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:392,height:850},hasTouch:true})
 p.on('pageerror',e=>{throw e})
 p.setDefaultTimeout(30000)
 await p.goto(require('url').pathToFileURL(__dirname+'/../index.html').href)
 await p.evaluate(()=>document.getElementById('play').click())
 const snap=async name=>{await p.waitForTimeout(230);await p.screenshot({path:__dirname+'/'+name+'.png'})}
 await p.tap('#library')
 assert.equal(await p.locator('#grid button:enabled').count(),0)
 await p.tap('#return')
 await p.tap('.piece:enabled')
 await p.evaluate(()=>{
 const interval=setInterval(()=>{
  if(document.querySelector('#total').textContent!=='0/40'){clearInterval(interval);return}
  document.querySelectorAll('.piece:enabled').forEach(b=>b.click())
 },240)
 })
 await p.waitForSelector('#scan:visible')
 await snap('transition')
 await p.waitForSelector('#scan',{state:'hidden'})
 await p.reload()
 await p.evaluate(()=>document.getElementById('play').click())
 await p.tap('#library')
 assert.equal(await p.locator('#grid button:enabled').count(),1)
 await snap('collection')
 await p.mouse.move(200,270);await p.mouse.down();await p.mouse.move(60,330);await p.mouse.up()
 await p.keyboard.press('Escape')
 assert.equal(await p.innerText('#level'),'LEVEL 2')
 console.log('Hologram playback, persistence and resume passed')
 }finally{await b.close()}
})()
