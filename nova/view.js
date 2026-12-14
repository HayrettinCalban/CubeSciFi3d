import * as T from 'three'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {nova} from './model.js'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
const $=s=>document.querySelector(s)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,2))
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.12
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
$('#stage').append(renderer.domElement)
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,100)
scene.environment=new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture
scene.environmentIntensity=.64
const model=nova()
scene.add(model.root)
function lamp(color,intensity,x,y,z){
 const a=new T.DirectionalLight(color,intensity);a.position.set(x,y,z);scene.add(a);return a
}
const key=lamp(0xfff1e0,2.5,4,7,4)
key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.012
lamp(0x79cfff,3,-4,4,-4)
lamp(0x73c3ff,1,1,1,5)
function floor(geo,mat,y){
 const m=new T.Mesh(geo,mat);m.rotation.x=-Math.PI/2;m.position.y=y;scene.add(m);return m
}
const platform=floor(new T.CircleGeometry(3.05,128),new T.MeshStandardMaterial({color:0x172634,roughness:.77,metalness:.42}),-.012)
platform.receiveShadow=true
for(const r of [2.53,2.945,3.04])floor(new T.RingGeometry(r,r+.012,160),new T.MeshBasicMaterial({color:0x427490}),-.006)
for(let i=0;i<60;i++){
 const tick=floor(new T.PlaneGeometry(.017,i%5?.061:.14),new T.MeshBasicMaterial({color:i%5?0x49738c:0x94d8ff}),0)
 const a=i*Math.PI/30;tick.position.x=Math.sin(a)*2.79;tick.position.z=Math.cos(a)*2.79;tick.rotation.z=-a
}
const controls=new OrbitControls(camera,renderer.domElement)
controls.enablePan=false;controls.minZoom=.75;controls.maxZoom=2.4;controls.maxPolarAngle=1.49;controls.autoRotateSpeed=1.6
controls.target.set(0,1.19,.26)
function resize(){
 const {clientWidth:w,clientHeight:h}=$('#stage')
 const extent=Math.max(3.02,3.2*h/w)
 camera.top=extent;camera.bottom=-extent;camera.right=extent*w/h;camera.left=-camera.right;camera.updateProjectionMatrix()
 renderer.setSize(w,h)
}
window.addEventListener('resize',resize);resize()
function spin(on){controls.autoRotate=on;$('#spin').setAttribute('aria-pressed',on);$('#spin').textContent=on?'Durdur':'Döndür'}
function pose(game){
 spin(false)
 camera.zoom=1;camera.updateProjectionMatrix()
 camera.position.copy(controls.target).add(game?new T.Vector3(0,Math.sin(.91)*10,-Math.cos(.91)*10):new T.Vector3(6.8,5.2,8.5))
 controls.update()
}
$('#game').onclick=()=>pose(true)
$('#hero').onclick=()=>pose(false)
$('#spin').onclick=()=>spin(!controls.autoRotate)
controls.addEventListener('start',()=>spin(false))
for(const b of document.querySelectorAll('[data-color]')){
 b.style.background=b.dataset.color
 b.onclick=()=>{
  model.armor.color.set(b.dataset.color)
  model.edge.color.copy(model.armor.color).lerp(new T.Color('white'),.24)
  document.querySelector('[data-color][aria-pressed=true]').setAttribute('aria-pressed',false)
  b.setAttribute('aria-pressed',true)
 }
}
pose(false)
renderer.setAnimationLoop(()=>{
 controls.update()
 model.label.rotation.y=camera.position.z<0?Math.PI:0
 renderer.render(scene,camera)
})
window.exportModel=async()=>{
 const binary=await new GLTFExporter().parseAsync(model.root,{binary:true})
 return await new Promise(resolve=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob([binary]))})
}
