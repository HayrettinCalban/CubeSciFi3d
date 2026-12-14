import * as T from 'three'
import {buildShape,missions,lastLevel} from './shapes.js'
import thumbs from './thumbs.json'

export function archive(renderer,camera,geometry,read,save){
 const $=id=>document.getElementById(id)
 const scene=new T.Scene(),panel=$('archive')
 const collected=new Set()
 try{for(const n of JSON.parse(read('models','[]')))if(Number.isInteger(n)&&missions[n])collected.add(n)}catch{}
 const shader=new T.ShaderMaterial({
  uniforms:{time:{value:0},fade:{value:1}},
  vertexShader:`
   varying vec3 N,p;
   varying float height;
   void main(){
    N=normalize(normalMatrix*normal);p=position;
    vec4 v=modelViewMatrix*instanceMatrix*vec4(position,1.);
    height=v.y;
    gl_Position=projectionMatrix*v;
   }`,
  fragmentShader:`
   varying vec3 N,p;
   varying float height;
   uniform float time,fade;
   void main(){
    vec3 a=abs(p);
    float seam=smoothstep(.37,.49,max(min(a.x,a.y),max(min(a.y,a.z),min(a.x,a.z))));
    float l=max(0.,dot(normalize(N),normalize(vec3(-.5,.68,.78))));
    float scan=pow(max(0.,cos(height*.68-time*3.)),28.);
    float lines=.83+.17*sin(height*76.);
    vec3 c=mix(vec3(.03,.18,.59),vec3(.11,.86,.98),l);
    c+=seam*vec3(.27,.55,.65)+scan*.46;
    gl_FragColor=vec4(c*lines,fade*.95);
   }`,transparent:true
 })
 let mesh,size,t=0,drag=null
 function show(n){
  if(mesh){scene.remove(mesh);mesh.dispose();mesh=null}
  $('specimen').textContent=n?missions[n]:'Finish a level to unlock a model'
  for(const el of $('grid').children)el.classList.toggle('chosen',+el.value===n)
  if(!n)return
  const s=buildShape(n)
  mesh=new T.InstancedMesh(geometry,shader,s.blocks.length)
  const matrix=new T.Matrix4()
  s.blocks.forEach(({cell},i)=>mesh.setMatrixAt(i,matrix.makeTranslation(...cell.map((v,j)=>v-(s.max[j]+s.min[j])/2))))
  mesh.rotation.set(s.pitch,s.yaw,s.roll,'ZXY')
  size=s.unit/38.8
  scene.add(mesh)
 }
 function counter(){
  $('total').textContent=collected.size+'/'+lastLevel
  $('archiveCount').textContent=collected.size+' / '+lastLevel
 }
 counter()
 function open(){
  panel.hidden=false
  $('grid').replaceChildren()
  for(let n=1;n<=lastLevel;n++){
   const b=document.createElement('button')
   b.value=n;b.disabled=!collected.has(n)
   b.setAttribute('aria-label',b.disabled?'Locked '+n:missions[n])
   if(!b.disabled){
    const img=new Image();img.src=thumbs[n-1];img.alt=''
    b.append(img)
   }else b.textContent=String(n).padStart(2,'0')
   b.onclick=()=>show(n)
   $('grid').append(b)
  }
  show([...collected].at(-1))
  $('grid').scrollTop=($('grid').querySelector('.chosen')?.offsetTop||0)-72
  $('return').focus()
 }
 function close(){
  panel.hidden=true;drag=null
  $('library').focus()
 }
 const stage=$('inspect')
 stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]}
 stage.onpointermove=e=>{
  if(!drag||!mesh)return
  const f=3.6/stage.clientWidth
  mesh.rotateOnWorldAxis(new T.Vector3(0,1,0),(e.clientX-drag[0])*f)
  mesh.rotateOnWorldAxis(new T.Vector3(1,0,0),(e.clientY-drag[1])*f)
  drag=[e.clientX,e.clientY]
 }
 stage.onlostpointercapture=()=>drag=null
 $('return').onclick=close
 function collect(n){
  const fresh=!collected.has(n)
  collected.add(n);save('models',JSON.stringify([...collected]))
  counter();show(n)
  $('scan').textContent=(fresh?'ARCHIVED  /  ':'SCANNED  /  ')+missions[n]
 }
 function draw(dt,progress=null){
  const preview=progress!==null
  t+=dt;shader.uniforms.time.value=t
  if(mesh){
   if(!drag)mesh.rotateOnWorldAxis(new T.Vector3(0,1,0),dt*(preview?1.65:.49))
   const anim=preview?Math.min(1,progress*6,(1-progress)*6):1
   shader.uniforms.fade.value=anim
   mesh.scale.setScalar(size*(preview?.71:.83)*(.65+.35*anim))
   mesh.position.y=preview?-.6:.3
  }
  renderer.render(scene,camera)
 }
 return {open,close,collect,draw,has:n=>collected.has(n),get active(){return !panel.hidden}}
}
