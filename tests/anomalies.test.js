import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {buildShape,batches} from '../src/shapes.js'
import {decorate,loadout,extraTargets,ARMOR,ICE,BLAST,PORTAL} from '../src/anomalies.js'

for(let level=1;level<=20;level++){
 const {blocks}=buildShape(level)
 const cells=new Set(blocks.map(b=>b.cell.join()))
 for(const b of blocks){
  b.faces=b.cell.some((v,i)=>[-1,1].some(d=>{
   const c=b.cell.slice();c[i]=v+d
   return !cells.has(c.join())
  }))
 }
 decorate(level,blocks)
 const units=loadout(level,blocks,batches(level,blocks)).flat()
 for(const color of new Set(blocks.map(b=>b.color))){
  const need=blocks.reduce((n,b)=>n+(b.color===color?b.kind===ARMOR?2:1:0),0)
  const supply=units.reduce((n,[c,count])=>n+(c===color?count:0),0)
  assert.equal(supply,need,'level '+level+' color '+color)
 }
 assert.equal(units.some(p=>p[2]==='arc'),level>=9)
 assert.equal(units.some(p=>p[2]==='prism'),level>=7)
 for(const b of blocks.filter(b=>b.kind===PORTAL)){
  assert.equal(b.twin.twin,b)
  assert.equal(b.twin.color,b.color)
  assert.equal(extraTargets(b,null,1)[0].target,b.twin)
  b.twin.busy=true
  assert.equal(extraTargets(b,null,1).length,0)
  b.twin.busy=false
 }
 if([3,4,5,10].includes(level))assert.ok(blocks.some(b=>b.kind===({3:ICE,4:ARMOR,5:BLAST,10:PORTAL})[level]))
}
const same=[0,1,2,3,4].map(x=>({pos:new Vector3(x,0,0),faces:1}))
const b=same[0];b.same=same
same[1].busy=true
assert.deepEqual(extraTargets(b,'arc',2).map(r=>r.target),same.slice(2,4))
assert.equal(extraTargets(b,'arc',0).length,0)
b.kind=BLAST
same[1].busy=false
same[2].pos.set(0,1,0)
assert.equal(extraTargets(b,null,1).length,1)
assert.equal(extraTargets(b,null,3).length,2)
console.log('Special cubes, charge budgets, loadouts and target reservations OK')
