import {ICE, ARMOR, BLAST, PORTAL} from './anomalies.js'

const DAILY_PREFIX = ['Chrono','Astra','Vortex','Solstice','Cryo','Pulse','Nova','Helios','Zenith','Quasar','Aether','Nebula']
const DAILY_SUFFIX = ['Relay','Citadel','Spindle','Halo','Prism','Beacon','Reactor','Vessel','Crown','Core','Anchor','Gate']
const MODIFIERS = ['no_boost','four_slots','cryo_storm','armored_core','hyper_spin']
const PALETTES = [
 [0, 3, 12, 1, 4],
 [2, 4, 9, 8, 10],
 [3, 13, 0, 12, 8],
 [1, 12, 3, 4, 0],
 [9, 2, 4, 10, 3],
 [6, 13, 3, 8, 10]
]

function mulberry32(seed){
 let a = seed >>> 0
 return () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0
  let t = Math.imul(a ^ (a >>> 15), 1 | a)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
 }
}

function hashString(str){
 let h = 2166136261
 for(let i = 0; i < str.length; i++){
  h ^= str.charCodeAt(i)
  h = Math.imul(h, 16777619)
 }
 return h >>> 0
}

export function todayKey(){
 const d = new Date()
 return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export function yesterdayKey(){
 const d = new Date(Date.now() - 86400000)
 return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export function dailyConfig(dateStr = todayKey()){
 const seed = hashString('cubescifi_' + dateStr)
 const rand = mulberry32(seed)
 const name = DAILY_PREFIX[Math.floor(rand() * DAILY_PREFIX.length)] + ' ' + DAILY_SUFFIX[Math.floor(rand() * DAILY_SUFFIX.length)]
 const modifier = MODIFIERS[Math.floor(rand() * MODIFIERS.length)]
 return { date: dateStr, seed, name, modifier }
}

// Deterministic symmetric sci-fi voxel generator guaranteed within [-15..15]^3.
export function buildProceduralShape(seed, depth = 2){
 const rand = mulberry32(seed)
 const palette = PALETTES[Math.floor(rand() * PALETTES.length)]
 const c = i => palette[i % palette.length]
 const map = new Map(), sides = [-1, 1]
 const put = (x, y, z, color) => {
  const rx = Math.round(x), ry = Math.round(y), rz = Math.round(z)
  if(Math.abs(rx) > 14 || Math.abs(ry) > 14 || Math.abs(rz) > 14) return
  map.set(rx + ',' + ry + ',' + rz, { cell: [rx, ry, rz], color })
 }
 function box(x, y, z, a, b, c2, k){
  for(let i = x; i <= a; i++) for(let j = y; j <= b; j++) for(let h = z; h <= c2; h++) put(i, j, h, k)
 }
 function ball(x, y, z, w, h, d, k){
  for(let i = -Math.floor(w); i <= w; i++) for(let j = -Math.floor(h); j <= h; j++) for(let l = -Math.floor(d); l <= d; l++)
   if((i / w) ** 2 + (j / h) ** 2 + (l / d) ** 2 <= 1) put(i + x, j + y, l + z, k)
 }
 function disk(y, r, k, inner = 0){
  for(let x = -Math.floor(r); x <= r; x++) for(let z = -Math.floor(r); z <= r; z++){
   const dist = Math.hypot(x, z)
   if(dist <= r && dist >= inner) put(x, y, z, k)
  }
 }
 function hoop(r, w, d, k){
  for(let y = -r; y <= r; y++) for(let x = -r; x <= r; x++){
   const dist = Math.hypot(x, y)
   if(dist <= r + .45 && dist >= r - w) box(x, y, -d, x, y, d, k)
  }
 }

 const archetype = Math.floor(rand() * 5)
 if(archetype === 0){
  // Orbital Star Core + Rings + Pods
  const coreR = 5 + Math.floor(rand() * 3)
  ball(0, 0, 0, coreR, coreR, coreR, c(0))
  hoop(coreR + 4, 1.4, 1, c(1))
  disk(0, coreR + 4, c(2), coreR + 2.2)
  const spokes = 4 + Math.floor(rand() * 3) * 2
  for(let i = 0; i < spokes; i++){
   const a = i * Math.PI * 2 / spokes
   ball(Math.cos(a) * (coreR + 5), Math.sin(a) * (coreR + 5), 0, 2, 2, 2, c(3 + (i % 2)))
  }
 } else if(archetype === 1){
  // Twin-Wing Interceptor / Station
  const len = 8 + Math.floor(rand() * 4)
  for(let z = -len; z <= len; z++){
   const w = Math.max(2, 5 - Math.floor(Math.abs(z) / 3))
   box(-w, -2, z, w, 2, z, Math.abs(z) > len - 3 ? c(3) : c(0))
  }
  for(const s of sides){
   for(let i = 3; i <= 11; i++){
    const span = Math.max(1, 6 - Math.floor(i / 2.2))
    box(s * i, -1, -span, s * i, 1, span, i % 3 === 0 ? c(2) : c(1))
   }
   ball(s * 11, 0, 0, 2, 3, 2, c(4))
  }
  ball(0, 3, 2, 3, 2.5, 4, c(2))
 } else if(archetype === 2){
  // Crystal Spire Cluster
  const count = 4 + Math.floor(rand() * 3)
  disk(-2, 7, c(0)); disk(-3, 6, c(1))
  for(let k = 0; k < count; k++){
   const a = k * Math.PI * 2 / count
   const ox = k === 0 ? 0 : Math.round(Math.cos(a) * 5)
   const oz = k === 0 ? 0 : Math.round(Math.sin(a) * 5)
   const h = k === 0 ? 13 : 7 + Math.floor(rand() * 5)
   for(let y = -1; y < h; y++){
    const w = Math.max(1, Math.min(3, h - y, y + 2))
    for(let dx = -w; dx <= w; dx++) for(let dz = -w; dz <= w; dz++)
     if(Math.abs(dx) + Math.abs(dz) <= w) put(ox + dx, y - 3, oz + dz, y > h - 3 ? c(4) : c(1 + (k % 3)))
   }
  }
 } else if(archetype === 3){
  // Layered Reactor Stack
  const tiers = 3 + Math.floor(rand() * 2)
  for(let y = -10; y <= 10; y++) disk(y, 3.2, c(0))
  for(let t = 0; t < tiers; t++){
   const y = Math.round(-8 + t * (16 / Math.max(1, tiers - 1)))
   disk(y, 8.5, c(1 + (t % 2)), 4)
   disk(y + 1, 7.5, c(3), 4)
  }
  for(const s of sides) for(const z of sides) box(s * 7, -8, z * 7, s * 8, 8, z * 8, c(4))
 } else {
  // Geometric Nova Octahedron + Halo
  const r = 9 + Math.floor(rand() * 2)
  for(let x = -r; x <= r; x++) for(let y = -r; y <= r; y++) for(let z = -r; z <= r; z++){
   const m = Math.abs(x) + Math.abs(y) + Math.abs(z)
   if(m <= r && m >= r - 3) put(x, y, z, Math.abs(y) < 2 ? c(4) : Math.abs(x) === Math.abs(z) ? c(2) : y > 0 ? c(1) : c(0))
  }
  hoop(r + 2, 1.2, 0, c(3))
  for(const s of sides) ball(0, s * (r + 1), 0, 2, 2, 2, c(4))
 }

 const depths = Array.from({ length: Math.min(4, Math.max(1, depth)) }, (_, i) => i + 1)
 const blocks = [...map.values()].filter(({ cell: [x, y, z] }) =>
  sides.some(s => depths.some(d =>
   !map.has((x + d * s) + ',' + y + ',' + z) ||
   !map.has(x + ',' + (y + d * s) + ',' + z) ||
   !map.has(x + ',' + y + ',' + (z + d * s))
  ))
 )
 const min = [], max = []
 for(let i = 0; i < 3; i++){
  const axis = blocks.map(b => b.cell[i])
  min.push(Math.min(...axis)); max.push(Math.max(...axis))
 }
 const radius = Math.max(...blocks.map(b => Math.hypot(...b.cell.map((v, i) => Math.abs(v - (min[i] + max[i]) / 2) + .5))))
 return {
  blocks, min, max,
  pitch: .22 + (rand() - .5) * .35,
  yaw: .35 + (rand() - .5) * .45,
  roll: (rand() - .5) * .4,
  unit: Math.min(23, 181 / radius)
 }
}

export function decorateProcedural(seed, blocks, modifier = null, difficulty = 1){
 const types = modifier === 'cryo_storm'
  ? [ICE, ICE, BLAST, PORTAL]
  : modifier === 'armored_core'
  ? [ARMOR, ARMOR, BLAST, PORTAL]
  : [ICE, ARMOR, BLAST, PORTAL]
 let s = (seed * 997) >>> 0
 const pool = blocks.filter(b => b.faces)
 for(let i = pool.length - 1; i > 0; i--){
  s = (Math.imul(s, 1664525) + 1013904223) >>> 0
  const j = s % (i + 1)
  ;[pool[i], pool[j]] = [pool[j], pool[i]]
 }
 const ratio = Math.min(.30, .10 + difficulty * .018 + (modifier === 'cryo_storm' || modifier === 'armored_core' ? .06 : 0))
 const partners = new Map()
 pool.slice(0, Math.ceil(pool.length * ratio)).forEach((b, i) => {
  b.kind = types[i % types.length]
  if(b.kind !== PORTAL) return
  const other = partners.get(b.color)
  if(!other) partners.set(b.color, b)
  else { b.twin = other; other.twin = b; partners.delete(b.color) }
 })
 for(const b of partners.values()) b.kind = 0
}

export const BOSS_RUSH_LEVELS = [10, 20, 30, 40]
