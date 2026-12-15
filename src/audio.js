import {ICE, ARMOR, BLAST, PORTAL} from './anomalies.js'

const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
const SOLAR_ARP = [261.63, 329.63, 392.00, 493.88, 440.00, 392.00, 329.63, 293.66]
const SOLAR_BASS = [130.81, 130.81, 110.00, 146.83]
const NEON_ARP = [293.66, 349.23, 440.00, 523.25, 587.33, 523.25, 440.00, 349.23, 329.63, 392.00, 493.88, 587.33, 523.25, 440.00, 392.00, 329.63]
const NEON_BASS = [73.42, 73.42, 87.31, 65.41]
const BOSS_ARP = [220.00, 261.63, 293.66, 311.13, 329.63, 293.66, 261.63, 246.94]
const BOSS_BASS = [55.00, 55.00, 65.41, 61.74]

export function createAudio(isMusicOn, isSoundOn){
 let ac = null, master = null, noise = null
 let stepAt = 0, step = 0, crackAt = 0, laserAt = 0

 function unlock(){
  if(!ac){
   const Ctx = window.AudioContext || window.webkitAudioContext
   if(!Ctx) return
   ac = new Ctx()
   master = ac.createDynamicsCompressor()
   master.threshold.value = -14
   master.ratio.value = 6
   master.connect(ac.destination)
  }
  if(ac.state === 'suspended') ac.resume()
 }

 function tone(f, to, d, vol = .05, music = false, type = 'sine', cutoff = 0){
  if(!ac || !(music ? isMusicOn() : isSoundOn())) return
  const t = ac.currentTime
  const o = ac.createOscillator(), g = ac.createGain()
  o.type = type
  o.frequency.setValueAtTime(Math.max(20, f), t)
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d)
  g.gain.setValueAtTime(.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + Math.min(.012, d * .25))
  g.gain.exponentialRampToValueAtTime(.0001, t + d)
  if(cutoff > 0){
   const flt = ac.createBiquadFilter()
   flt.type = 'lowpass'
   flt.frequency.setValueAtTime(cutoff, t)
   o.connect(flt).connect(g).connect(master)
  } else {
   o.connect(g).connect(master)
  }
  o.start(t); o.stop(t + d + .01)
 }

 function ensureNoise(){
  if(noise || !ac) return noise
  noise = ac.createBuffer(1, Math.ceil(ac.sampleRate * .25), ac.sampleRate)
  const samples = noise.getChannelData(0)
  for(let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
  return noise
 }

 function burstNoise(freq, dur, vol){
  if(!ac || !isSoundOn()) return
  const buf = ensureNoise()
  if(!buf) return
  const now = ac.currentTime
  const src = ac.createBufferSource(), filter = ac.createBiquadFilter(), amp = ac.createGain()
  src.buffer = buf
  filter.type = 'bandpass'; filter.frequency.value = freq
  amp.gain.setValueAtTime(vol, now)
  amp.gain.exponentialRampToValueAtTime(.0001, now + dur)
  src.connect(filter).connect(amp).connect(master)
  src.start(now); src.stop(now + dur + .01)
 }

 function laser(combo = 0, style = 0){
  if(!ac || !isSoundOn() || ac.currentTime < laserAt) return
  laserAt = ac.currentTime + .042
  const semi = PENTATONIC[Math.min(PENTATONIC.length - 1, Math.floor(combo / 4))]
  const mult = Math.pow(2, semi / 12) * (.97 + Math.random() * .06)
  if(style === 2){
   tone(1320 * mult, 340, .062, .017, false, 'sawtooth', 2600)
  } else if(style === 1){
   tone(760 * mult, 210, .085, .022, false, 'triangle')
  } else if(style === 4){
   tone(1040 * mult, 390, .072, .018, false, 'sine')
   tone(1560 * mult, 780, .05, .009, false, 'triangle')
  } else {
   tone(900 * mult, 260, .066, .018, false, 'sine')
  }
 }

 function fracture(color, last, kind = 0, combo = 0){
  if(!ac || !isSoundOn() || (!last && ac.currentTime < crackAt)) return
  crackAt = ac.currentTime + .038
  const pitchBoost = 1 + Math.min(combo, 40) * .006
  if(last){
   burstNoise(780, .24, .34)
   tone(196, 44, .38, .13, false, 'triangle')
   tone(523.25, 1046.5, .42, .05, false, 'sine')
   tone(659.25, 1318.5, .46, .035, false, 'triangle')
   tone(783.99, 1567.98, .5, .03, false, 'sine')
   return
  }
  if(kind === ICE){
   burstNoise(4200, .055, .1)
   tone(1760 * pitchBoost, 2640 * pitchBoost, .09, .026, false, 'sine')
   tone(2349 * pitchBoost, 1980, .08, .016, false, 'triangle')
   return
  }
  if(kind === BLAST){
   burstNoise(620, .14, .22)
   tone(160, 42, .18, .09, false, 'sawtooth', 520)
   return
  }
  if(kind === PORTAL){
   tone(520 * pitchBoost, 1080 * pitchBoost, .12, .028, false, 'sine')
   tone(880 * pitchBoost, 440, .12, .02, false, 'triangle')
   return
  }
  burstNoise(2200 + Math.random() * 1400, .055, .12)
  const f = [659, 784, 988, 1175, 1318][color % 5] * (.96 + .08 * Math.random()) * pitchBoost
  tone(226, 89, .072, .036, false, 'sine')
  tone(f, f * .84, .095, .022, false, 'sine')
 }

 function armorHit(){
  if(!ac || !isSoundOn()) return
  burstNoise(3400, .05, .12)
  tone(1180, 510, .09, .03, false, 'square', 2200)
  tone(740, 320, .08, .022, false, 'triangle')
 }

 function arcZap(){
  if(!ac || !isSoundOn()) return
  tone(1650, 420, .07, .016, false, 'sawtooth', 3200)
 }

 function empLock(){
  tone(480, 110, .28, .06, false, 'sawtooth', 900)
  tone(190, 95, .24, .05, false, 'square', 600)
 }

 function unlockChime(){
  if(!ac || !isSoundOn()) return
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((f, i) => setTimeout(() => tone(f, f * 1.01, .24, .042, false, 'triangle'), i * 70))
 }

 function victoryFanfare(){
  if(!ac || !isSoundOn()) return
  const notes = [392, 523.25, 659.25, 783.99, 1046.5]
  notes.forEach((f, i) => setTimeout(() => {
   tone(f, f, .38, .05, false, 'triangle')
   tone(f * .5, f * .5, .42, .035, false, 'sine')
  }, i * 95))
 }

 function tickMusic(clock, {neon, boss, bossPhase = 1, overdrive = false, shield = false}){
  if(!ac || !isMusicOn() || clock < stepAt) return
  const tempo = boss ? Math.max(.14, .23 - (bossPhase - 1) * .018) : neon ? .195 : .34
  stepAt = clock + tempo
  const s = step++
  if(boss){
   const f = BOSS_ARP[s % BOSS_ARP.length] * (shield ? 1.06 : 1)
   const cut = 750 + bossPhase * 320 + (overdrive ? 450 : 0)
   tone(f, f * .995, tempo * 1.35, .018, true, 'sawtooth', cut)
   if(s % 2 === 0){
    const b = BOSS_BASS[Math.floor(s / 2) % BOSS_BASS.length]
    tone(b, b, tempo * 1.8, .028, true, 'sawtooth', 340 + bossPhase * 70)
   }
  } else if(neon){
   const f = NEON_ARP[s % NEON_ARP.length]
   tone(f, f, tempo * 1.4, .016, true, 'triangle', 1800)
   if(s % 4 === 0){
    const b = NEON_BASS[Math.floor(s / 4) % NEON_BASS.length]
    tone(b, b, tempo * 3.6, .024, true, 'sawtooth', 420)
   }
  } else {
   const f = SOLAR_ARP[s % SOLAR_ARP.length]
   tone(f, f, .52, .016, true, 'sine')
   if(s % 4 === 0){
    const b = SOLAR_BASS[Math.floor(s / 4) % SOLAR_BASS.length]
    tone(b, b, 1.15, .018, true, 'triangle', 500)
   }
  }
  if(overdrive && s % 2 === 1){
   const base = boss ? BOSS_ARP[s % BOSS_ARP.length] : neon ? NEON_ARP[s % NEON_ARP.length] : SOLAR_ARP[s % SOLAR_ARP.length]
   tone(base * 2, base * 2, tempo * .9, .009, true, 'sine')
  }
 }

 return {
  unlock,
  tone,
  laser,
  fracture,
  armorHit,
  arcZap,
  empLock,
  unlockChime,
  victoryFanfare,
  tickMusic,
  resetMusic: clock => { stepAt = clock }
 }
}
