import * as T from 'three'
import {buildShape,isBoss,missions} from './shapes.js'

// The navigation buttons follow the projected positions of the actual voxel models.
export function chart(renderer,colors,ship,gallery,current,select,i18n,stats){
 const $=id=>document.getElementById(id),surface=$('systems')
 const scene=new T.Scene(),world=new T.Group(),camera=new T.PerspectiveCamera(41,392/580,1,2000)
 const depth=290/Math.tan(41*Math.PI/360)
 camera.position.z=depth
 scene.add(world,new T.HemisphereLight(0xffffff,0xc39bff,1.9))
 const sun=new T.DirectionalLight(0xfff4ea,2.1);sun.position.set(-1,3,4);scene.add(sun)
 const cube=new T.BoxGeometry(.94,.94,.94),paint=new T.MeshLambertMaterial()
 const dots=[]
 for(let i=0;i<2500;i++){
  const a=i*2.39996,r=Math.sqrt(i)*11
  dots.push(Math.sin(a)*r,Math.cos(a)*r,-200-140*Math.sin(i))
 }
 const stars=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dots,3)),new T.PointsMaterial({size:1.6,color:0xbdecff,transparent:true,opacity:.72}))
 scene.add(stars)
 ship.scale.setScalar(.115);ship.rotation.set(.85,-.8,-.15,'ZXY')
 world.add(ship)
 const cache=new Map(),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let sector,selected,drag,time=0,yaw=0,pitch=0,travel=1
 const start=new T.Vector3(),end=new T.Vector3()
 function build(offset){
  const group=new T.Group(),nodes=[],paths=[]
  for(let i=0;i<20;i++){
   const n=i+1+offset,row=Math.floor(i/4),col=row%2?3-i%4:i%4
   const z=Math.sin(i*1.66)*64,scale=1-z/depth
   const pos=new T.Vector3((col-1.5)*91*scale,(229-row*112+Math.sin(i*1.55)*11)*scale,z)
   const s=buildShape(n),mesh=new T.InstancedMesh(cube,paint,s.blocks.length)
   const matrix=new T.Matrix4()
   s.blocks.forEach(({cell,color},idx)=>{
    mesh.setMatrixAt(idx,matrix.makeTranslation(...cell.map((v,k)=>v-(s.min[k]+s.max[k])/2)))
    mesh.setColorAt(idx,new T.Color(colors[color][0]).lerp(new T.Color(colors[color][1]),.52))
   })
   mesh.position.copy(pos);mesh.rotation.set(s.pitch,s.yaw,s.roll,'ZXY')
   mesh.scale.setScalar(s.unit*.154*scale)
   group.add(mesh)
   if(i){
    const a=nodes[i-1].pos,m=pos.clone().lerp(a,.5)
    if(i%4===0)m.x+=col===0?-37:37
    else m.y+=i%2?-14:14
    m.z-=38
    const path=new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,pos),20,1.25,6,false),new T.MeshBasicMaterial())
    paths.push(path);group.add(path)
   }
   const btn=document.createElement('button')
   btn.setAttribute('aria-label',(isBoss(n)?'Boss ':'Level ')+n+' '+missions[n])
   btn.classList.toggle('bossNode',isBoss(n))
   btn.innerHTML='<b>'+n+'</b><em class="nodeStars"></em>'
   btn.onclick=()=>select(n)
   nodes.push({n,btn,pos,mesh,base:s.yaw})
  }
  world.add(group)
  return {group,nodes,paths,offset}
 }
 function open(offset){
  if(sector)sector.group.visible=false
  if(!cache.has(offset))cache.set(offset,build(offset))
  sector=cache.get(offset);sector.group.visible=true
  surface.replaceChildren(...sector.nodes.map(o=>o.btn))
  const cleared=sector.nodes.filter(o=>gallery.has(o.n)).length
  const sectorStars=sector.nodes.reduce((sum,o)=>sum+stats.starsFor(o.n),0)
  $('explored').textContent=i18n.t('explored',{
   sector:offset?i18n.t('neonGalaxy'):i18n.t('solarSystem'),
   cleared,
   stars:sectorStars
  })
  $('solar').setAttribute('aria-pressed',!offset)
  $('neon').setAttribute('aria-pressed',!!offset)
  $('atlas').classList.toggle('purple',!!offset)
  for(const {n,btn} of sector.nodes){
   const st=stats.starsFor(n)
   btn.classList.toggle('here',n===current())
   btn.classList.toggle('cleared',gallery.has(n))
   btn.classList.toggle('starred',st>0)
   const em=btn.querySelector('.nodeStars')
   if(em)em.textContent=st?'★'.repeat(st):''
  }
  sector.paths.forEach((path,i)=>path.material.color.set(gallery.has(offset+i+1)?0x50ffbf:offset?0xbb75ff:0x459ff3))
  yaw=pitch=0;drag=null;selected=null
  const local=current()-offset
  const target=local>0&&local<=20?local:Math.min(20,sector.nodes.findIndex(o=>!gallery.has(o.n))+1||20)
  select(offset+target)
  draw(0)
 }
 function anchor(node){
  const p=node.pos.clone()
  p.x+=p.x<0?32:-32
  p.y+=p.y>180?-25:26
  p.z+=24
  return p
 }
 function point(n){
  const node=sector.nodes[n-1-sector.offset]
  for(const item of sector.nodes)item.btn.setAttribute('aria-pressed',item===node)
  if(!selected)ship.position.copy(anchor(sector.nodes[Math.max(0,n-2-sector.offset)]))
  start.copy(ship.position);end.copy(anchor(node))
  travel=reduced.matches?1:0
  selected=n
 }
 const projected=new T.Vector3()
 function draw(dt){
  if(!reduced.matches)time+=dt
  travel=Math.min(1,travel+dt*1.7)
  ship.position.lerpVectors(start,end,travel*travel*(3-2*travel))
  ship.position.z+=Math.sin(travel*Math.PI)*48
  world.rotation.set(pitch,yaw,0)
  stars.rotation.z=time*.012
  world.updateMatrixWorld();camera.updateMatrixWorld()
  for(const {mesh,pos,btn,base,n} of sector.nodes){
   mesh.rotation.y=base+.4*Math.sin(time*.85+n)
   projected.copy(pos).applyMatrix4(world.matrixWorld).project(camera)
   btn.style.transform='translate('+((1+projected.x)*196-32)+'px,'+((1-projected.y)*290-32)+'px)'
  }
  renderer.render(scene,camera)
 }
 surface.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,yaw,pitch}}
 surface.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>7&&!surface.hasPointerCapture(e.pointerId))surface.setPointerCapture(e.pointerId)
  yaw=T.MathUtils.clamp(drag.yaw+dx*.003,-.22,.22)
  pitch=T.MathUtils.clamp(drag.pitch+dy*.002,-.15,.15)
 }
 surface.onpointerup=surface.onpointercancel=()=>{drag=null}
 $('solar').onclick=()=>open(0)
 $('neon').onclick=()=>open(20)
 return {open,draw,point,get offset(){return sector?.offset||0}}
}
