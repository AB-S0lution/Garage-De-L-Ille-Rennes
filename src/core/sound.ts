// Bruits de panne synthétisés dans le navigateur: aucun fichier audio, aucun appel réseau.
// Chaque bruit est calculé échantillon par échantillon, ce qui permet aussi d'en dessiner l'onde avant de le jouer.

export type SoundId =
  | 'grincement'
  | 'frottement'
  | 'claquement'
  | 'coup'
  | 'ronronnement'
  | 'vibration'
  | 'cliquetis'
  | 'sifflement'
  | 'rates'
  | 'craquement'
  | 'demarreur'
  | 'echappement'

const SR = 22050
export const SECONDS = 3
const LEN = SR * SECONDS
const TAU = Math.PI * 2

/** Hasard reproductible: un même bruit a toujours la même onde. */
function rng(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1
  }
}

/** Filtre passe-bande (biquad): c'est lui qui donne la « matière » du bruit. */
function band(freq: number, q: number) {
  const w = (TAU * freq) / SR
  const al = Math.sin(w) / (2 * q)
  const a0 = 1 + al
  const b0 = al / a0
  const a1 = (-2 * Math.cos(w)) / a0
  const a2 = (1 - al) / a0
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0
  return (x: number) => {
    const y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    return y
  }
}

function low(freq: number) {
  const k = 1 - Math.exp((-TAU * freq) / SR)
  let y = 0
  return (x: number) => (y += k * (x - y))
}

/** Un choc: une fréquence qui s'éteint, avec un peu de métal autour. */
function hit(out: Float32Array, at: number, freq: number, decay: number, gain: number, rnd: () => number, grit = 0.5) {
  const start = Math.floor(at * SR)
  const f = band(freq * 1.7, 2.2)
  const n = Math.min(LEN - start, Math.floor(decay * 7 * SR))
  for (let i = 0; i < n; i++) {
    const t = i / SR
    const env = Math.exp(-t / decay)
    out[start + i] += gain * env * (Math.sin(TAU * freq * t) * (1 - grit) + f(rnd()) * grit * 3)
  }
}

type Gen = (out: Float32Array, rnd: () => number) => void

const gens: Record<SoundId, Gen> = {
  grincement(out, rnd) {
    // deux coups de frein: la plaquette glacée entre en résonance
    const b = band(2600, 9)
    let ph = 0
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const press = t < 1.25 ? t / 1.25 : t > 1.55 ? (t - 1.55) / 1.35 : -1
      const env = press < 0 || press > 1 ? 0 : Math.min(1, press * 8) * Math.pow(1 - press, 0.35)
      ph += (TAU * (2480 - press * 260 + Math.sin(TAU * 6.3 * t) * 34)) / SR
      out[i] = env * (Math.sin(ph) * 0.55 + Math.sin(ph * 2.01) * 0.16 + b(rnd()) * 0.9)
    }
  },
  frottement(out, rnd) {
    const a = band(1500, 1.4)
    const b = band(3700, 5)
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const turn = Math.pow(Math.max(0, Math.sin(TAU * 2.1 * t)), 2.4)
      const x = rnd()
      out[i] = turn * (a(x) * 1.6 + b(x) * 0.9) + a(x) * 0.12
    }
  },
  claquement(out, rnd) {
    // le cardan claque plus vite quand la voiture prend de la vitesse
    let t = 0.12
    let k = 0
    while (t < SECONDS - 0.1) {
      hit(out, t, 420 + (k % 2) * 60, 0.018, 0.9, rnd, 0.6)
      hit(out, t + 0.004, 130, 0.03, 0.5, rnd, 0.1)
      t += 0.3 - Math.min(0.15, t * 0.055)
      k++
    }
  },
  coup(out, rnd) {
    for (const [t, g] of [
      [0.3, 1],
      [0.46, 0.55],
      [1.5, 0.95],
      [1.68, 0.5],
      [2.5, 0.8],
    ]) {
      hit(out, t, 74, 0.07, g, rnd, 0.12)
      hit(out, t + 0.006, 310, 0.022, g * 0.5, rnd, 0.7)
    }
  },
  ronronnement(out, rnd) {
    const l = low(260)
    const b = band(240, 3)
    let ph = 0
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const v = 0.45 + 0.55 * Math.min(1, t / 2.2)
      ph += (TAU * (62 + 62 * v)) / SR
      const x = rnd()
      out[i] = v * (0.5 * Math.sin(ph) + 0.22 * Math.sin(ph * 2) + b(x) * 1.5 + l(x) * 0.7) * (0.82 + 0.18 * Math.sin(TAU * 11 * v * t))
    }
  },
  vibration(out, rnd) {
    const l = low(170)
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const shake = Math.pow(0.5 + 0.5 * Math.sin(TAU * 14 * t), 2)
      const swell = 0.55 + 0.45 * Math.sin(TAU * 0.33 * t - 0.6)
      out[i] = swell * (shake * (Math.sin(TAU * 58 * t) * 0.8 + Math.sin(TAU * 117 * t) * 0.28) + l(rnd()) * 0.8)
    }
  },
  cliquetis(out, rnd) {
    let t = 0.05
    while (t < SECONDS - 0.05) {
      hit(out, t, 2300, 0.0045, 0.75 + 0.2 * rnd(), rnd, 0.55)
      const rev = t > 1 && t < 2.3 ? Math.sin(((t - 1) / 1.3) * Math.PI) : 0
      t += 0.098 - rev * 0.055
    }
    const l = low(130)
    for (let i = 0; i < LEN; i++) out[i] += l(rnd()) * 0.35
  },
  sifflement(out, rnd) {
    let ph = 0
    const b = band(2100, 3)
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const rev = t < 1.7 ? Math.pow(t / 1.7, 1.4) : Math.max(0, 1 - (t - 1.7) / 1.1)
      ph += (TAU * (760 + rev * 2100)) / SR
      out[i] = (0.12 + rev * 0.7) * (Math.sin(ph) * 0.6 + b(rnd()) * 0.5)
    }
  },
  rates(out, rnd) {
    // quatre cylindres: un sur quatre ne donne pas
    let k = 0
    for (let t = 0.05; t < SECONDS - 0.1; t += 0.076 + (k % 4 === 0 ? 0.012 : 0)) {
      const miss = k % 4 === 2 && k % 12 !== 2
      hit(out, t, 66, 0.032, miss ? 0.12 : 0.9, rnd, 0.16)
      if (!miss) hit(out, t, 190, 0.012, 0.3, rnd, 0.6)
      k++
    }
  },
  craquement(out, rnd) {
    const b = band(900, 1.6)
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const g = (t > 0.35 && t < 0.95) || (t > 1.75 && t < 2.5)
      const teeth = (t * 88) % 1 < 0.35 ? 1 : 0.1
      out[i] = g ? teeth * (b(rnd()) * 2.4 + (((t * 88) % 1) - 0.5) * 0.5) : b(rnd()) * 0.05
    }
    hit(out, 0.97, 150, 0.04, 0.9, rnd, 0.3)
    hit(out, 2.52, 150, 0.04, 0.9, rnd, 0.3)
  },
  demarreur(out, rnd) {
    const l = low(900)
    let ph = 0
    let cy = 0
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const slow = Math.max(0.16, 1 - t / 3.1)
      cy += (TAU * 5.2 * slow) / SR
      const load = 0.55 + 0.45 * Math.sin(cy)
      ph += (TAU * (62 + 105 * slow * load)) / SR
      const saw = ((ph / TAU) % 1) * 2 - 1
      out[i] = Math.min(1, t * 20) * (0.35 + 0.65 * load) * (l(saw) * 0.8 + l(rnd()) * 0.2)
    }
  },
  echappement(out, rnd) {
    const l = low(520)
    const b = band(95, 1.5)
    let ph = 0
    for (let i = 0; i < LEN; i++) {
      const t = i / SR
      const rev = t > 0.9 && t < 2.4 ? Math.sin(((t - 0.9) / 1.5) * Math.PI) : 0
      ph += (TAU * (36 + rev * 46)) / SR
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(ph), 5)
      const x = rnd()
      out[i] = Math.tanh((pulse * 1.7 + pulse * l(x) * 3 + b(x) * 0.9 - 0.5) * (1 + rev)) * (0.6 + rev * 0.4)
    }
  },
}

const cache = new Map<SoundId, Float32Array>()

/** Échantillons du bruit, mis à niveau et adoucis au début et à la fin. */
export function samples(id: SoundId): Float32Array {
  const known = cache.get(id)
  if (known) return known
  const out = new Float32Array(LEN)
  let seed = 7
  for (const c of id) seed = (seed * 31 + c.charCodeAt(0)) | 0
  gens[id](out, rng(seed))
  let peak = 0.0001
  for (let i = 0; i < LEN; i++) peak = Math.max(peak, Math.abs(out[i]))
  const fade = Math.floor(SR * 0.025)
  for (let i = 0; i < LEN; i++) out[i] = (out[i] / peak) * Math.min(1, i / fade, (LEN - 1 - i) / fade)
  cache.set(id, out)
  return out
}

/** Hauteur de l'onde, en `n` barres de 0 à 1. */
export function envelope(id: SoundId, n: number): number[] {
  const d = samples(id)
  const step = Math.floor(LEN / n)
  return Array.from({ length: n }, (_, k) => {
    let sum = 0
    let max = 0
    for (let i = k * step; i < (k + 1) * step; i++) {
      sum += d[i] * d[i]
      max = Math.max(max, Math.abs(d[i]))
    }
    return Math.min(1, Math.sqrt(sum / step) * 1.5 + max * 0.3)
  })
}

/** Onde en barres SVG. La classe is-past colore ce qui a déjà été entendu. */
export function waveSVG(id: SoundId, n = 56): string {
  const bars = envelope(id, n)
    .map((v, i) => {
      const h = Math.max(1.5, v * 38)
      return `<rect x="${i * 4}" y="${(20 - h / 2).toFixed(1)}" width="2.4" height="${h.toFixed(1)}"/>`
    })
    .join('')
  return `<svg class="wave" viewBox="0 0 ${n * 4 - 1.6} 40" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>`
}

let ctx: AudioContext | null = null
let playing: { stop: () => void } | null = null

export const stopSound = () => playing?.stop()

/**
 * Joue un bruit (toujours à la suite d'un geste). `onProgress` va de 0 à 1.
 * Un seul bruit à la fois; relancer pendant la lecture arrête le précédent.
 */
export function playSound(id: SoundId, onProgress: (p: number) => void, onEnd: () => void): boolean {
  stopSound()
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
  } catch {
    return false
  }
  const ac = ctx
  const data = samples(id)
  const buf = ac.createBuffer(1, data.length, SR)
  buf.getChannelData(0).set(data)
  const src = ac.createBufferSource()
  const gain = ac.createGain()
  gain.gain.value = 0.42 // volontairement modéré
  src.buffer = buf
  src.connect(gain).connect(ac.destination)
  const t0 = performance.now()
  let raf = 0
  let done = false
  const finish = () => {
    if (done) return
    done = true
    cancelAnimationFrame(raf)
    playing = null
    onEnd()
  }
  const tick = () => {
    const p = (performance.now() - t0) / (SECONDS * 1000)
    if (p >= 1) return finish()
    onProgress(p)
    raf = requestAnimationFrame(tick)
  }
  src.onended = finish
  src.start()
  playing = {
    stop() {
      gain.gain.setTargetAtTime(0, ac.currentTime, 0.02)
      try {
        src.stop(ac.currentTime + 0.1)
      } catch {
        /* déjà arrêté */
      }
      finish()
    },
  }
  tick()
  return true
}

/** Colore les barres déjà jouées d'une onde. */
export function paintWave(svg: SVGSVGElement | null, p: number) {
  if (!svg) return
  const n = svg.children.length
  for (let i = 0; i < n; i++) svg.children[i].classList.toggle('is-past', i / n < p)
}
