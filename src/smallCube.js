import {BoxGeometry,Vector3} from 'three'

// One bevel per edge on dense boards, where a cube spans only 10?14 CSS pixels.
// Share each face corner with its adjacent bevels for smoothly interpolated normals.
export function smallCube(){
 const box=new BoxGeometry(.998,.998,.998)
 const {position,normal}=box.attributes
 const indices=Array.from(box.index.array)
 const corners=Array.from({length:8},()=>[])
 for(let i=0;i<position.count;i++){
  const p=new Vector3().fromBufferAttribute(position,i)
  const n=new Vector3().fromBufferAttribute(normal,i)
  const corner=(p.x>0?1:0)|(p.y>0?2:0)|(p.z>0?4:0)
  corners[corner][n.x?0:n.y?1:2]=i
  p.multiplyScalar(.42/.499).addScaledVector(n,.079)
  position.setXYZ(i,p.x,p.y,p.z)
 }
 function triangle(i,j,k){
  const a=new Vector3().fromBufferAttribute(position,i)
  const b=new Vector3().fromBufferAttribute(position,j)
  const c=new Vector3().fromBufferAttribute(position,k)
  if(b.sub(a).cross(c.sub(a)).dot(a)>0)indices.push(i,j,k)
  else indices.push(i,k,j)
 }
 corners.forEach((start,id)=>{
  triangle(...start)
  for(let axis=0;axis<3;axis++){
   const bit=1<<axis
   if(id&bit)continue
   const end=corners[id|bit],u=(axis+1)%3,v=(axis+2)%3
   triangle(start[u],start[v],end[v])
   triangle(start[u],end[v],end[u])
  }
 })
 box.clearGroups()
 box.deleteAttribute('uv')
 box.setIndex(indices)
 return box
}
