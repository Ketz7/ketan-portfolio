// components/ascii/ambience.js
// Surf, made in the browser: brown noise through a low-pass filter that opens and swells
// as the wave comes in, plus a little hiss when it breaks. Driven by the same breath
// curve as the picture, so sound, tide and caption stay together.

function noiseBuffer(ctx, seconds, brown) {
  const len = ctx.sampleRate * seconds
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const d = buf.getChannelData(0)
  let last = 0
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 } else d[i] = w * 0.3
  }
  return buf
}

/** @param {() => number} getBreath 0..1, 1 = wave fully in */
export function startSurf(getBreath) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()
  const master = ctx.createGain()
  master.gain.value = 0
  master.gain.linearRampToValueAtTime(0.7, ctx.currentTime + 3)
  master.connect(ctx.destination)

  const body = ctx.createBufferSource()
  body.buffer = noiseBuffer(ctx, 6, true); body.loop = true
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'; lp.frequency.value = 400
  const swell = ctx.createGain(); swell.gain.value = 0.2
  body.connect(lp).connect(swell).connect(master)

  const foam = ctx.createBufferSource()
  foam.buffer = noiseBuffer(ctx, 3, false); foam.loop = true
  const hp = ctx.createBiquadFilter()
  hp.type = 'highpass'; hp.frequency.value = 2500
  const hiss = ctx.createGain(); hiss.gain.value = 0
  foam.connect(hp).connect(hiss).connect(master)

  body.start(); foam.start()
  const id = setInterval(() => {
    const b = getBreath()
    const now = ctx.currentTime
    lp.frequency.setTargetAtTime(280 + 900 * b, now, 0.3)
    swell.gain.setTargetAtTime(0.14 + 0.46 * b, now, 0.3)
    hiss.gain.setTargetAtTime(0.015 + 0.08 * b * b * b, now, 0.2)
  }, 100)

  return {
    stop() {
      clearInterval(id)
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.25)
      setTimeout(() => ctx.close(), 1200)
    },
  }
}
