// Validate level data before replacing the playable build.
const {buildShape,batches}=require('./src/shapes.js')
for(let level=1;level<=20;level++){
 const {blocks}=buildShape(level)
 const left=new Map()
 for(const {color} of blocks)left.set(color,(left.get(color)||0)+1)
 for(const [color,n] of batches(level,blocks).flat()){
  if(!Number.isInteger(n)||n<1||!left.has(color))throw Error('Invalid shooter in level '+level)
  left.set(color,left.get(color)-n)
 }
 if([...left.values()].some(n=>n!==0))throw Error('Unbalanced level '+level)
}
const fs=require('fs')
const path=require('path')
const local=name=>path.join(__dirname,'src',name)
const js=require('esbuild').buildSync({entryPoints:[local('src.js')],bundle:true,minify:true,write:false}).outputFiles[0].text
const doc=fs.readFileSync(local('index.html'),'utf8').replace('</style>',()=>fs.readFileSync(local('nova.css'),'utf8')+'</style>')
const bundled=doc.replace('<script src="game.js"></script>',()=>'<script>'+js+'</script>')
fs.writeFileSync(path.join(__dirname,'index.html'),bundled)
