import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export function nova(style=0,compact=false){
 const root=new T.Group()
 root.name='NOVA • 01'
 const skin=(name,color,metalness=.3,roughness=.29)=>new T.MeshStandardMaterial({name,color,metalness,roughness})
 const armor=skin('Enamel',0x1669f5,.26,.24),edge=skin('Trim',0x4ebcff,.36,.24)
 const metal=skin('Titanium',0x7288a3,.78,.24),night=skin('Graphite',0x19263c,.54,.31)
 const black=skin('Carbon',0x080f1c,.18,.43),gold=skin('Amber',0xffa320,.32,.3)
 const white=skin('Ceramic',0xe2f0ff,.34,.27)
 function lit(name,color,strength){
  const m=skin(name,color,.12,.2);m.emissive.set(color);m.emissiveIntensity=strength;return m
 }
 const light=lit('Ion',0x00eaff,2.5),core=lit('Plasma',0xcfffff,4),ink=lit('Display',0xeaffff,.72)
 let group=root
 function sub(name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);group.add(g);return g
 }
 function add(geometry,m,x,y,z){
  const a=new T.Mesh(geometry,m);a.position.set(x,y,z);group.add(a);a.castShadow=a.receiveShadow=true;return a
 }
 function box(m,x,y,z,w,h,d,b=.07){
  return add(new RoundedBoxGeometry(w,h,d,compact?1:2,Math.min(b,w*.48,h*.48,d*.48)),m,x,y,z)
 }
 function disc(m,x,y,z,r,h,axis='y',n=48,r2=r){
  const a=add(new T.CylinderGeometry(r,r2,h,compact?Math.min(n,16):n),m,x,y,z)
  if(axis==='z')a.rotation.x=Math.PI/2
  if(axis==='x')a.rotation.z=-Math.PI/2
  return a
 }
 function ring(m,x,y,z,r,t){
  return add(new T.TorusGeometry(r,t,compact?5:10,compact?20:64),m,x,y,z)
 }
 const chassis=sub('Dock')
 group=chassis
 disc(black,0,.21,0,1.24,.36,'y',12,1.32)
 disc(metal,0,.42,0,1.31,.15,'y',12,1.39)
 disc(night,0,.55,0,1.19,.16)
 disc(light,0,.64,0,1.165,.07)
 disc(black,0,.74,0,1.22,.14)
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const foot=sub('Landing pad',sx*1.01,0,sz*.91)
  foot.rotation.y=sx*sz*.35
  group=foot
  box(black,0,.119,0,.86,.238,1.03,.095)
  box(metal,0,.24,0,.85,.12,.98)
  box(armor,0,.41,0,.85,.34,.96,.12)
  box(night,0,.38,sz*.48,.55,.17,.06)
  box(light,0,.38,sz*.516,.39,.065,.025)
  for(const k of [-1,1])box(night,sx*.43,.38,.14*k,.04,.13,.11,.02)
  group=chassis
 }
 group=root
 const head=sub('Emitter',0,1.53,0)
 group=head
 box(night,0,-.04,-.08,2.52,1.59,2.41,.41)
 box(armor,0,.09,-.18,2.46,1.6,2.39,.39)
 box(black,0,.15,-.29,1.74,1.67,1.87,.27)
 box(metal,0,.973,-.28,1.5,.085,1.46,.04)
 box(black,0,1.02,-.28,1.4,.075,1.37,.035)
 for(const s of [-1,1]){
  box(armor,s*1.035,.195,-.22,.72,1.49,2.38,.26)
  box(edge,s*1.04,.92,.165,.38,.047,.94)
  box(white,s*1.04,.923,.43,.4,.047,.185)
  box(night,s*1.04,.922,-.805,.43,.055,.63)
  for(let i=0;i<3;i++)box(metal,s*1.04,.963,-1+i*.19,.31,.049,.07)
  disc(black,s*1.336,.04,-.02,.72,.21,'x',16)
  disc(metal,s*1.456,.04,-.02,.628,.123,'x',16)
  disc(night,s*1.535,.04,-.02,.533,.105,'x',16)
  disc(light,s*1.598,.04,-.02,.404,.038,'x')
  disc(armor,s*1.63,.04,-.02,.334,.077,'x',12)
  disc(night,s*1.681,.04,-.02,.161,.034,'x',6)
  disc(white,s*1.703,.04,-.02,.081,.012,'x',6)
  box(gold,s*1.38,.12,-.96,.062,.55,.145,.03).rotation.x=-.33
  box(gold,s*1.38,.12,-1.17,.066,.55,.095,.03).rotation.x=-.33
  box(white,s*.98,.22,-1.38,.48,.71,.095,.07)
  box(night,s*.98,.28,-1.435,.33,.46,.06)
  box(light,s*.98,.28,-1.47,.115,.29,.022)
 }
 box(night,0,.15,-1.37,1.42,.86,.18,.09)
 for(let i=-2;i<=2;i++)box(i===0?light:metal,i*.228,.15,-1.468,.124,.5,.059).rotation.z=-.19
 box(light,0,1.061,.257,.82,.027,.051)
 // Raised glyphs on the top panel remain geometry in the exported model.
 const label=sub('Counter',0,1.072,-.3)
 group=label
 for(const sign of [-1,1]){
  const x=sign*.296
  for(let k=-1;k<=1;k++){
   if(k===0&&sign===1)continue
   box(ink,x,0,k*.37,.43,.044,.118,.02)
  }
  for(const i of [-1,1])for(const j of [-1,1])box(ink,x+i*.207,0,j*.18,.112,.044,.32,.02)
 }
 group=head
 const lens=sub('Optics',0,.01,.79)
 group=lens
 disc(night,0,0,.22,.908,.52,'z',12)
 disc(metal,0,0,.5,.844,.095,'z',12)
 disc(black,0,0,.77,.678,.54,'z')
 for(let i=0;i<3;i++)disc(light,0,0,.605+i*.145,.695,.066,'z')
 for(let i=0;i<4;i++){
  const a=Math.PI*i/2+Math.PI/4
  box(metal,.706*Math.cos(a),.706*Math.sin(a),.77,.18,.18,.56).rotation.z=a
 }
 disc(night,0,0,1.02,.825,.17,'z',12,.75)
 disc(armor,0,0,1.31,.835,.48,'z',12,.86)
 disc(edge,0,0,1.55,.794,.08,'z',12,.846)
 disc(night,0,0,1.618,.747,.123,'z',12)
 disc(metal,0,0,1.688,.617,.055,'z',32)
 disc(black,0,0,1.724,.565,.03,'z')
 ring(light,0,0,1.753,.476,.045)
 ring(metal,0,0,1.754,.371,.041)
 const glass=add(new T.SphereGeometry(.325,compact?12:40,compact?8:24),light,0,0,1.75)
 glass.scale.z=.43
 add(new T.SphereGeometry(.212,compact?12:40,compact?8:20),core,0,0,1.808).scale.z=.5
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  disc(white,.673*Math.cos(a),.673*Math.sin(a),1.687,.042,.025,'z',6)
  box(i%3===0?gold:night,.825*Math.cos(a),.825*Math.sin(a),1.325,.046,.156,.294,.021).rotation.z=a
 }
 // Cosmetic frames share the NOVA pivot, label clearance and floor plane.
 if(style){
  const accent=[0,0x17ff9a,0xff602d,0xbc70ff,0xffca39,0x00f6ff,0xff4386][style]||0x00eaff
  light.color.set(accent);light.emissive.set(accent);light.emissiveIntensity=1.1
  gold.color.set(accent)
  if(style===1){
   // Swept ceramic fins
   for(const s of [-1,1]){
    box(white,s*1.27,.75,-.72,.29,.92,1.58,.13).rotation.x=.42
    box(light,s*1.27,1.15,-.57,.17,.14,1.39).rotation.x=.42
   }
   ring(white,0,0,1.45,.89,.105)
  }else if(style===2){
   // Squared industrial shell
   for(const s of [-1,1]){
    // Keep the faceplates on the front of the rails, clear of the circular trim.
    const x=s*1.12
    box(night,x,0,.92,.38,1.68,1.58)
    box(armor,x,0,1.756,.32,1.51,.12,.045)
    for(const y of [-.41,0,.41])box(light,x,y,1.827,.18,.13,.04,.018)
   }
   // Attach the rear covers in body coordinates, independent of the moving front.
   group=head
   for(const s of [-1,1]){
    box(black,s*1.5,.29,-1.14,.52,1.5,.72,.11)
    for(const z of [-1.24,-1.04])box(gold,s*1.764,.12,z,.028,.48,.085,.012).rotation.x=-.33
    for(const z of [-1.35,-1.14,-.93])box(gold,s*1.5,1.05,z,.39,.09,.12)
   }
  }else if(style===3){
   // Faceted crystal crown
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4
    const gem=add(new T.OctahedronGeometry(.37),i%2?edge:gold,Math.cos(a)*.93,Math.sin(a)*.93,1.3)
    gem.rotation.z=a;gem.scale.set(1,.6,1.4)
   }
   for(const s of [-1,1]){
    const prism=add(new T.OctahedronGeometry(.59),gold,s*1.28,.8,-1.06)
    prism.scale.set(.57,1.43,1);prism.rotation.z=-s*.22
   }
  }else if(style===4){
   // Solar halo and segmented shoulder panels
   ring(gold,0,0,1.04,1.18,.084)
   ring(light,0,0,1.04,1.04,.026)
   metal.color.set(0xe2a42b)
   for(const s of [-1,1])for(let i=0;i<3;i++){
    const x=s*(1.06+i*.21)
    box(i===1?gold:white,x,.8-i*.16,-.59,.22,.68,1.9-i*.23).rotation.x=.35
   }
  }else if(style===5){
   // Nebula: dual energy rings + swept prism blades
   ring(light,0,0,1.18,1.14,.065)
   ring(edge,0,0,1.46,.96,.04)
   for(const s of [-1,1]){
    box(edge,s*1.32,.52,-.48,.2,.72,1.9,.09).rotation.z=s*.24
    box(light,s*1.46,.82,-.34,.1,.16,1.56,.04).rotation.z=s*.24
    const shard=add(new T.OctahedronGeometry(.42),light,s*1.12,.95,.4)
    shard.scale.set(.5,1.2,1.1)
   }
  }else if(style===6){
   // Eclipse: obsidian-gold corona spikes + twin eclipse rings
   metal.color.set(0xffc94a)
   ring(gold,0,0,1.22,1.24,.085)
   ring(light,0,0,1.38,.98,.045)
   for(let i=0;i<6;i++){
    const a=i*Math.PI/3
    const spike=add(new T.ConeGeometry(.24,.9,4),i%2?gold:light,Math.cos(a)*1.28,Math.sin(a)*1.28,1.22)
    spike.rotation.z=a-Math.PI/2
   }
   for(const s of [-1,1]){
    box(black,s*1.28,.55,-.6,.34,1.18,1.62,.12).rotation.x=.22
    box(gold,s*1.38,.96,-.52,.14,.15,1.42,.04).rotation.x=.22
   }
  }
 }
 return {root,head,armor,edge,light,label}
}
