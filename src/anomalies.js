// Cube tags are also the per-instance shader codes.
export const ICE=1, ARMOR=2, BLAST=3, PORTAL=4
const plans=[
 [],[],[],[ICE],[ARMOR],[BLAST],[ICE],[ICE,ARMOR],[BLAST],[ARMOR],
 [PORTAL],[BLAST,PORTAL],[ICE,BLAST],[ARMOR,PORTAL],[ICE,ARMOR],
 [BLAST,PORTAL],[ICE,BLAST,ARMOR],[ARMOR,PORTAL],[ICE,PORTAL,BLAST],
 [ARMOR,BLAST,PORTAL],[ICE,ARMOR,BLAST,PORTAL]
]
export const tips={
 3:'ICE  ·  Break a neighbor to thaw it faster',
 4:'ARMOR  ·  Silver plates take two hits',
 5:'BLAST  ·  Sparks clear nearby matching cubes',
 7:'PRISM  ·  Relays other active colors',
 9:'ARC  ·  Lightning jumps to matching cubes',
 10:'PORTAL  ·  Twin rings transmit a hit'
}
export function decorate(level,blocks){
 const types=level>20?[ICE,ARMOR,BLAST,PORTAL,...(level>=30?[ARMOR]:[])]:plans[level]||[]
 if(!types.length)return
 let seed=level*997
 const pool=blocks.filter(b=>b.faces)
 // A stable shuffle avoids bands along the voxel generation axes.
 for(let i=pool.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const j=seed%(i+1)
  ;[pool[i],pool[j]]=[pool[j],pool[i]]
 }
 const partners=new Map()
 pool.slice(0,Math.ceil(pool.length*(level>20 ? .105+(level-20)*.006: .055+level*.002))).forEach((b,i)=>{
  b.kind=types[i%types.length]
  if(b.kind!==PORTAL)return
  const other=partners.get(b.color)
  if(!other)partners.set(b.color,b)
  else{
   b.twin=other;other.twin=b
   partners.delete(b.color)
  }
 })
 for(const b of partners.values())b.kind=0
}
export function loadout(level,blocks,queues){
 const pieces=queues.flat()
 // Preserve original queue lengths and links. Pay for armor with matching charges.
 for(const color of new Set(blocks.filter(b=>b.kind===ARMOR).map(b=>b.color))){
  const plates=blocks.filter(b=>b.kind===ARMOR&&b.color===color).length
  const units=pieces.filter(p=>p[0]===color)
  for(let i=0;i<plates;i++)units[i%units.length][1]++
 }
 for(let j=0;j<queues.length;j++)queues[j].forEach((p,i)=>{
  if(level>=9&&j===1&&i%3===0)p[2]='arc'
  if(level>=7&&j===0&&i%3===0)p[2]='prism'
 })
 return queues
}
export function extraTargets(b,mode,available){
 const result=[]
 const add=(target,style,from)=>{
  if(!target||target.busy||target===b||result.some(r=>r.target===target)||result.length>=available)return
  result.push({target,style,from})
 }
 if(!available)return result
 if(b.kind===PORTAL)add(b.twin,'portal',b)
 if(b.kind===BLAST){
  for(const c of b.same){
   if(!c.kind&&c.pos.distanceToSquared(b.pos)<=3)add(c,'blast',b)
   if(result.length>=3)break
  }
 }
 if(mode==='arc'&&!result.length){
  let from=b
  for(let i=0;i<Math.min(2,available);i++){
   let nearest,distance=17
   for(const c of b.same){
    if(c===b||c.kind||c.busy||!c.faces||result.some(r=>r.target===c))continue
    const d=from.pos.distanceToSquared(c.pos)
    if(d<distance){distance=d;nearest=c}
   }
   if(!nearest)break
   add(nearest,'arc',from);from=nearest
  }
 }
 return result
}
