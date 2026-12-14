const fs=require('fs'),{chromium}=require('playwright-core')
process.chdir(__dirname)
const js=require('esbuild').buildSync({entryPoints:['view.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('Nova.html',fs.readFileSync('view.html','utf8').replace('<script src="view.js"></script>',()=>'<script>'+js+'</script>'))
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const p=await b.newPage({viewport:{width:800,height:820}})
 p.on('pageerror',console.error)
 await p.goto(require('url').pathToFileURL(__dirname+'/Nova.html').href)
 await p.waitForTimeout(480)
 await p.screenshot({path:'Nova.png'})
 fs.writeFileSync('Nova.glb',Buffer.from(await p.evaluate(()=>window.exportModel()),'base64'))
 await p.click('#game');await p.waitForTimeout(350);await p.screenshot({path:'Game.png'})
 }finally{await b.close()}
})()
