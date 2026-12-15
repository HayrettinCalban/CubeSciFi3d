import * as T from "three"
import {nova} from '../nova/model.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Orthographic view onto the active slots. Feet and body pivot together about the vertical axis.
export function createDock(element, colors, i18n, isColorblind){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 renderer.setPixelRatio(2)
 renderer.setSize(392,427)
 element.append(renderer.domElement)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-196,196,150,-277,1,800)
 const pitch=.91
 camera.position.set(0,400*Math.sin(pitch),400*Math.cos(pitch))
 camera.lookAt(0,0,0)
 scene.add(new T.HemisphereLight(0xf8ffff,0x769adf,1.8))
 const sun=new T.DirectionalLight(0xffffff,2.45)
 sun.position.set(-3,6,5);scene.add(sun)
 const rim=new T.DirectionalLight(0x98deff,2.1)
 rim.position.set(2,3,-4);scene.add(rim)
 const catalogs=new Map(), previews=new Map()
 let equipped=0
 function models(style,compact=true){
  const cache=compact?catalogs:previews
  if(cache.has(style))return cache.get(style)
  const template=nova(style,compact)
  template.head.remove(template.label)
  template.root.updateMatrixWorld()
  const grouped=new Map(), optics=template.head.getObjectByName("Optics")
  template.root.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   g.applyMatrix4(o.matrixWorld)
   const key=o.material.name+(o.parent===optics?'_lens':'')
   if(!grouped.has(key))grouped.set(key,{m:o.material,gs:[],lens:o.parent===optics})
   grouped.get(key).gs.push(g)
  })
  const parts=[...grouped.values()].map(({m,gs,lens})=>{
   if(!m.emissiveIntensity||m.emissiveIntensity===1)m.metalness*=.45
   const geometry=mergeGeometries(gs)
   geometry.deleteAttribute('uv')
   return [m,compact?mergeVertices(geometry):geometry,lens]
  })
  const variants=colors.map(([hi,mid])=>{
   const body=new T.Group()
   const slider=new T.Group();body.add(slider)
   for(const [m,g,lens] of parts){
    const paint=m.clone()
    if(m===template.armor||m===template.edge)paint.color.set(m===template.edge?hi:mid)
    ;(lens?slider:body).add(new T.Mesh(g,paint))
   }
   body.scale.setScalar(15)
   body.rotation.y=Math.PI
   return body
  })
  cache.set(style,variants)
  return variants
 }
 function studio(){
  const stage=new T.Scene()
  for(const light of scene.children)if(light.isLight)stage.add(light.clone())
  return stage
 }
 let dirty=false
 const tileScene=studio()
 function equip(style){
  equipped=style
  for(const p of list){
   const model=models(style)[p.color].clone()
   p.body.remove(p.slider.parent)
   p.body.add(model)
   p.slider=model.children[0]
  }
 }
 // Render the queue from the same model and camera as the active units.
 const sprites=new Map()
 function sprite(color,style=equipped){
  const key=style*colors.length+color
  if(sprites.has(key))return sprites.get(key)
  const model=models(style)[color]
  dirty=true
  tileScene.add(model);renderer.render(tileScene,camera);tileScene.remove(model)
  const tile=document.createElement('canvas')
  tile.width=116;tile.height=148
  tile.getContext('2d').drawImage(renderer.domElement,334,192,116,148,0,0,116,148)
  const url='url('+tile.toDataURL()+')'
  sprites.set(key,url);return url
 }
 const labelShape=new T.PlaneGeometry(30,30)
 const list=new Set()
 function add(p){
  const base=new T.Group(),body=new T.Group()
  scene.add(base);base.add(body)
  const model=models(equipped)[p.color].clone()
  body.add(model);p.slider=model.children[0];p.kick=0;p.velocity=0
  const canvas=document.createElement('canvas')
  canvas.width=176;canvas.height=144
  const ctx=canvas.getContext('2d'),texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  const material=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false})
  const label=new T.Mesh(labelShape,material)
  label.rotation.x=-Math.PI/2;label.position.set(0,40,4.5)
  body.add(label)
  function number(){
   ctx.clearRect(0,0,176,144)
   ctx.font='900 104px "Arial Black", Arial, sans-serif'
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
   ctx.lineWidth=16;ctx.strokeStyle='#170e10';ctx.fillStyle=p.emp?'#75eaff':'#fff9eb'
   ctx.strokeText(p.n,88,78,148);ctx.fillText(p.n,88,76,148)
   if(isColorblind?.()){
    ctx.fillStyle='#08162be0'
    ctx.beginPath();ctx.arc(30,27,22,0,Math.PI*2);ctx.fill()
    ctx.strokeStyle='#ffffff';ctx.lineWidth=3;ctx.stroke()
    ctx.fillStyle='#ffffff';ctx.font='bold 30px Arial'
    ctx.fillText(i18n.symbol(p.color),30,29)
   }
   if(p.emp){
    ctx.strokeStyle='#53f4ff';ctx.lineWidth=8
    ctx.beginPath();ctx.arc(88,76,58,0,Math.PI*2);ctx.stroke()
    ctx.fillStyle='#ffea52';ctx.font='bold 42px Arial'
    ctx.fillText('⚡',88,24)
   }
   texture.needsUpdate=true
  }
  number()
  base.position.set(p.x-196,0,0)
  Object.assign(p,{base,body,number,texture,material,aim:0})
  list.add(p)
 }
 function remove(p){
  scene.remove(p.base);p.material.dispose();p.texture.dispose();list.delete(p)
 }
 function refreshNumbers(){
  for(const p of list)p.number()
 }
 function draw(dt,clock){
  if(!list.size&&!dirty)return
  for(const p of list){
   let size=1
   if(p.liftStart!=null){
    const t=Math.min(1,(clock-p.liftStart)/.34)
    const f=t*t*(3-2*t)
    p.base.position.x=T.MathUtils.lerp(p.oldX,p.x,f)-196
    p.base.position.z=T.MathUtils.lerp(p.oldZ,-61/Math.sin(pitch),f)
    p.base.position.y=(1-f)*p.oldY+48*Math.sin(t*Math.PI)
    size=1-.28*f
    p.base.scale.setScalar(size)
   }else{
    const t=Math.min(1,(clock-p.arrive)/.21)
    p.base.position.x=p.x-196+(p.from-p.x)*(1-t)**2
    p.base.position.z=(p.top-558)*(1-t)**2/Math.sin(pitch)
    p.base.position.y=32*Math.sin(t*Math.PI)
   }
   p.angle+=(p.aim-p.angle)*(1-Math.exp(-23*dt))
   p.body.rotation.y=-p.angle+(p.emp?Math.sin(clock*42)*.07:0)
   // A damped return spring on the optical assembly leaves the feet planted.
   const decay=Math.exp(-31*dt),slope=p.velocity+31*p.kick
   p.kick=(p.kick+slope*dt)*decay
   p.velocity=(p.velocity-31*slope*dt)*decay
   p.slider.position.z=-Math.min(.26,p.kick)
   if(p.empty!=null){
    const k=Math.min(1,(clock-p.empty)/.16)
    p.base.scale.setScalar(size*(1-k*k))
    if(k>=1)remove(p)
   }
  }
  renderer.render(scene,camera)
  dirty=list.size>0
 }
 function clear(){for(const p of list)remove(p)}
 return {add,draw,clear,sprite,studio,equip,refreshNumbers,preview:(style,color)=>models(style,false)[color].clone()}
}
