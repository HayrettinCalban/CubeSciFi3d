import assert from 'node:assert/strict'
import {buildShape,batches,lastLevel} from '../src/shapes.js'

for(let level=1;level<=lastLevel;level++){
 const {blocks}=buildShape(level)
 const counts=new Map()
 for(const block of blocks){
  assert.ok(!('kind' in block) && !('twin' in block))
  counts.set(block.color,(counts.get(block.color)||0)+1)
 }
 for(const unit of batches(level,blocks).flat()){
  assert.equal(unit.length,2)
  const [color,n]=unit
  assert.ok(n>0 && Number.isInteger(n))
  counts.set(color,counts.get(color)-n)
 }
 for(const [color,left] of counts)assert.equal(left,0,'level '+level+' color '+color)
}
console.log('Plain cubes and exact per-color charge counts OK')
