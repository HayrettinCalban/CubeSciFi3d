import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export const SHIP_LIVERIES = [
 { name: 'Vanguard', goal: 0,  pearl: 0xdceaff, blue: 0x2259de, slate: 0x263756, steel: 0x6179a5, amber: 0xff8422, glass: 0x087799, neon: 0x8bffff, ice: 0x15caff },
 { name: 'Crimson',  goal: 10, pearl: 0x3b3f4e, blue: 0xd92546, slate: 0x181b26, steel: 0x6b6f82, amber: 0xffc13b, glass: 0x6e0c25, neon: 0xff9e6d, ice: 0xff4669 },
 { name: 'Solaris',  goal: 20, pearl: 0xfff7e6, blue: 0xf0a818, slate: 0x3a2d24, steel: 0xb09675, amber: 0xff5a1f, glass: 0x0c788a, neon: 0xfff59e, ice: 0xffb830 },
 { name: 'Nebula',   goal: 30, pearl: 0xcfc4ff, blue: 0x8232f5, slate: 0x1c163d, steel: 0x6c5ba8, amber: 0xff49c2, glass: 0x1e4096, neon: 0x73ffff, ice: 0xc26eff },
 { name: 'Eclipse',  goal: 40, pearl: 0x242836, blue: 0xffbf36, slate: 0x0b0e17, steel: 0x52576b, amber: 0xff3b78, glass: 0x29112e, neon: 0xffe280, ice: 0xff4c8b }
]

function buildStarship(liveryIdx = 0){
 const pal = SHIP_LIVERIES[liveryIdx] || SHIP_LIVERIES[0]
 const ship = new T.Group()
 const paint = (color, metalness = .23) => new T.MeshStandardMaterial({color, metalness, roughness: .32, flatShading: true})
 const mats = {
  pearl: paint(pal.pearl),
  blue: paint(pal.blue),
  slate: paint(pal.slate),
  steel: paint(pal.steel),
  amber: paint(pal.amber),
  glass: paint(pal.glass, .46),
  neon: new T.MeshBasicMaterial({color: pal.neon}),
  ice: new T.MeshBasicMaterial({color: pal.ice})
 }
 function add(parent, g, m, x, y, z){
  const obj = new T.Mesh(g, m); obj.position.set(x, y, z); parent.add(obj); return obj
 }
 function panel(m, x, y, z, w, h, d, r = 2){
  return add(ship, new RoundedBoxGeometry(w, h, d, 1, r), m, x, y, z)
 }
 function hull(m, sections){
  const vertices = [], indices = []
  sections.forEach(([z, x, y, w, h], i) => {
   for(const [u, v] of [[-1,-.5],[-.6,-1],[.6,-1],[1,-.5],[1,.5],[.6,1],[-.6,1],[-1,.5]]) vertices.push(x + w * u, y + h * v, z)
   if(i) for(let j = 0; j < 8; j++){
    const a = (i - 1) * 8 + j, b = (i - 1) * 8 + (j + 1) % 8
    indices.push(a, b, a + 8, b, b + 8, a + 8)
   }
  })
  const end = 8 * (sections.length - 1)
  for(let j = 1; j < 7; j++) indices.push(0, j + 1, j, end, end + j, end + j + 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(indices); geo.computeVertexNormals()
  add(ship, geo, m, 0, 0, 0)
 }
 const {slate, pearl, blue, glass, ice, amber, steel, neon} = mats
 hull(slate, [[-79,0,0,23,12],[-10,0,0,27,19],[103,0,1,5,5]])
 hull(pearl, [[-67,0,8,21,12],[-13,0,9,24,17],[49,0,7,16,12],[105,0,3,5,4]])
 hull(blue, [[46,0,17,6,2],[78,0,11,5,2],[106,0,5,4,2]])
 hull(slate, [[-35,0,22,16,5],[-9,0,24,17,12],[37,0,16,13,6],[50,0,16,10,3]])
 hull(glass, [[-31,0,26,14,4],[-9,0,28,15,10],[32,0,20,11,5],[42,0,19,9,2]])
 hull(ice, [[-20,0,36,1,.8],[-9,0,38,1,.8],[30,0,25,1,.8]])
 const engines = []
 const jetCoreMat = new T.MeshBasicMaterial({color: pal.neon, transparent: true, opacity: .92, blending: T.AdditiveBlending, depthWrite: false})
 const jetGlowMat = new T.MeshBasicMaterial({color: pal.ice, transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false})
 for(const s of [-1, 1]){
  hull(pearl, [[-73,62*s,-4,42,4],[-36,49*s,-3,35,6],[33,18*s,-4,8,3]])
  hull(blue, [[-74,93*s,-2,14,6],[-43,76*s,0,11,5],[19,29*s,0,5,4]])
  hull(amber, [[-72,72*s,1,4,1],[-40,58*s,4,3,1],[-13,43*s,4,2,1]])
  hull(blue, [[-86,42*s,27,4,24],[-63,39*s,22,5,25],[-24,33*s,10,5,4]])
  panel(amber, 42*s, 48, -75, 9, 5, 22)
  panel(slate, 35*s, 5, -33, 25, 26, 94, 6)
  panel(pearl, 35*s, 12, -28, 23, 18, 75, 5)
  panel(blue, 35*s, 21, -30, 12, 3, 65)
  for(let j = 0; j < 4; j++) panel(steel, s*35, 23, -54 + 7*j, 15, 2, 3)
  panel(amber, 35*s, 12, 2, 24, 19, 7)
  hull(steel, [[8,s*35,7,12,11],[28,s*31,5,9,8]])
  panel(slate, s*31, 5, 29, 15, 13, 4)
  panel(neon, s*31, 7, 32, 11, 3, 2)
  panel(slate, s*99, -2, -66, 10, 12, 37)
  panel(ice, s*99, -1, -45, 6, 6, 7)
  for(const [z, r, m] of [[-78,15,steel],[-85,13,slate],[-90,10,ice],[-93,7,neon]]){
   const obj = add(ship, new T.CylinderGeometry(r, r, 7, 12), m, 35*s, 5, z)
   obj.rotation.x = Math.PI / 2
  }
  for(const [r, mat] of [[6, jetCoreMat],[10, jetGlowMat]]){
   const jet = add(ship, new T.ConeGeometry(r, r * 8, 12), mat, 35*s, 5, -95 - r * 4)
   jet.rotation.x = -Math.PI / 2; engines.push(jet)
  }
  for(let j = 0; j < 3; j++) panel(neon, s*22, 9, 8 + j*7, 4, 5, 3)
 }
 function applyLivery(idx){
  const p = SHIP_LIVERIES[idx] || SHIP_LIVERIES[0]
  for(const k of Object.keys(mats)) mats[k].color.setHex(p[k])
  jetCoreMat.color.setHex(p.neon)
  jetGlowMat.color.setHex(p.ice)
 }
 return { ship, engines, applyLivery }
}

export function previewShip(liveryIdx){
 const { ship } = buildStarship(liveryIdx)
 return ship
}

// The hangar and navigation chart use the board renderer at its native scale.
export function flight(renderer){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-196,196,290,-290,.1,2000)
 camera.position.z=900
 const {ship, engines, applyLivery} = buildStarship(0)
 const chart=new T.Group(),planets=new T.Group()
 scene.add(ship,chart,planets)
 const sun=new T.DirectionalLight(0xfff0df,2.65);sun.position.set(-3,7,3)
 const rim=new T.DirectionalLight(0x80caff,3.6);rim.position.set(3,1,-4)
 scene.add(sun,rim,new T.HemisphereLight(0xc9e5ff,0x4d55a3,1.55))
 function add(parent,g,m,x,y,z){
  const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 function planet(r,x,y,c1,c2){
  const g=new T.Group()
  planets.add(g);g.position.set(x,y,-300);g.rotation.z=.32
  const m=new T.ShaderMaterial({
   uniforms:{hi:{value:new T.Color(c1)},lo:{value:new T.Color(c2)},time:{value:0}},
   vertexShader:`varying vec3 v,n;
    void main(){v=normal;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 v,n;uniform vec3 hi,lo;uniform float time;
    void main(){
     vec3 N=normalize(n);
     float y=v.y+.03*sin(9.*v.x+time+v.z*3.)+.008*sin(v.z*22.+v.x*11.);
     float bands=.48+.23*sin(y*19.)+.13*sin(y*55.)+.12*sin(y*132.);
     float L=pow(max(dot(N,normalize(vec3(-.67,.8,.38))),0.),1.15);
     vec3 color=mix(lo,hi,bands)*(.095+L*1.48)+vec3(.007,.012,.046);
     color+=pow(1.-max(.0,N.z),3.)*(.11+L)*vec3(.68,.89,1.);
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
    }`
  })
  const orb=add(g,new T.SphereGeometry(r,64,48),m,0,0,0)
  return {g,orb}
 }
 const giant=planet(100,146,-22,0xffbc74,0x922665)
 const moon=planet(23,-136,-154,0x85eaff,0x345cbe)
 for(const [r,w,opacity] of [[126,22,.43],[150,4,.7],[160,1,.45],[115,4,.55]]){
  const ring=add(giant.g,new T.RingGeometry(r,r+w,144),new T.MeshBasicMaterial({color:0xffb68c,opacity,transparent:true,side:T.DoubleSide,depthWrite:false}),0,0,0)
  ring.rotation.x=1.35
 }
 const stars=new T.BufferGeometry(),pos=[]
 for(let i=0;i<290;i++)pos.push(Math.random()*430-215,Math.random()*660-330,-530)
 stars.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const dust=new T.Points(stars,new T.PointsMaterial({color:0xbbddff,size:1.7,transparent:true,opacity:.52}))
 scene.add(dust)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let time=0
 const vessel=ship.clone()
 return {
  vessel,
  setLivery: idx => applyLivery(idx),
  draw(dt,map,modes=false){
   if(!reduced)time+=dt
   ship.visible=!map
   giant.g.position.set(modes?34:map?205:135,modes?12:map?25:-38,-300)
   moon.g.position.set(-150,modes?65:map?80:-191,-300)
   giant.g.scale.setScalar(modes?1.05:map?.63:1.23)
   for(const p of [giant,moon]){
    p.orb.material.uniforms.time.value=time*.35
    p.orb.rotation.y=time*.07
   }
   dust.position.y=18*Math.sin(time*.12)
   ship.position.set(-10,-104+Math.sin(time*1.25)*8,0)
   ship.scale.setScalar(1.51)
   ship.rotation.set(.57+.06*Math.sin(time),-.69+.18*Math.sin(time*.53),-.17+.11*Math.cos(time*.8),'ZXY')
   for(const j of engines)j.scale.y=1+Math.sin(time*22)*.07
   renderer.render(scene,camera)
  }
 }
}
