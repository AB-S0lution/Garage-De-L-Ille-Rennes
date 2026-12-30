// Matières calculées dans le navigateur: aucune image à télécharger, aucun fichier en plus.
// Chaque texture est peinte une fois dans un canvas, puis partagée par tous les dessins via <pattern>.

type Paint = (x: number, y: number) => [number, number, number, number]

/** Bruit de valeur, toujours identique d'une visite à l'autre. */
const hash = (x: number, y: number, s = 0) => {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295
}
const noise = (x: number, y: number, s = 0) => {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const u = (x - xi) ** 2 * (3 - 2 * (x - xi))
  const v = (y - yi) ** 2 * (3 - 2 * (y - yi))
  const a = hash(xi, yi, s) * (1 - u) + hash(xi + 1, yi, s) * u
  const b = hash(xi, yi + 1, s) * (1 - u) + hash(xi + 1, yi + 1, s) * u
  return a * (1 - v) + b * v
}
const cloud = (x: number, y: number, s = 0) =>
  noise(x, y, s) * 0.52 + noise(x * 2.1, y * 2.1, s + 1) * 0.27 + noise(x * 4.3, y * 4.3, s + 2) * 0.14 + noise(x * 9, y * 9, s + 3) * 0.07
const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

function paint(size: number, f: Paint): string {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')
  if (!ctx) return ''
  const img = ctx.createImageData(size, size)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = f(x / size, y / size)
      const i = (y * size + x) * 4
      img.data[i] = r
      img.data[i + 1] = g
      img.data[i + 2] = b
      img.data[i + 3] = a * 255
    }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL()
}

/** Acier passé au tour: sillons concentriques et reflets en éventail, comme sur une vraie face usinée. */
const turned = (worn: boolean): Paint => (px, py) => {
  const x = px - 0.5
  const y = py - 0.5
  const r = Math.hypot(x, y) * 2
  const a = Math.atan2(y, x)
  const fan = Math.abs(Math.cos(a - 0.72)) ** 9 * 0.36 + Math.abs(Math.cos(a - 0.2)) ** 34 * 0.16 + Math.abs(Math.sin(a - 0.95)) ** 26 * 0.1
  const fine = noise(r * 150, 0, 4) - 0.5
  const wide = noise(r * 26, 0, 9) - 0.5
  let l = 0.5 + fan + fine * (0.1 + fan * 0.3) + wide * (worn ? 0.26 : 0.05)
  let red = 0
  let blue = 0
  if (worn) {
    const score = step(0.62, 0.8, noise(r * 34, 0, 17))
    l -= score * 0.24
    red = score * 0.1 + step(0.5, 0.75, cloud(px * 6, py * 6, 5)) * 0.1
    blue = step(0.52, 0.72, cloud(px * 3 + 4, py * 3, 11)) * 0.12
    l -= 0.05
  }
  const v = Math.min(1, Math.max(0.08, l)) * 255
  return [v * (1 + red - blue * 0.6), v * (1.005 - red * 0.35 - blue * 0.1), v * (1.02 - red * 1.3 + blue), 1]
}

/** Peau de fonte: grain clair et sombre posé par-dessus la couleur. */
const grain: Paint = (x, y) => {
  const v = noise(x * 95, y * 95, 2) * 0.6 + hash(Math.floor(x * 190), Math.floor(y * 190)) * 0.4 + (cloud(x * 5, y * 5, 8) - 0.5) * 0.5
  return v > 0.5 ? [255, 255, 255, (v - 0.5) * 0.62] : [0, 0, 0, (0.5 - v) * 0.95]
}
const rubber: Paint = (x, y) => {
  const v = hash(Math.floor(x * 200), Math.floor(y * 200), 6) * 0.55 + cloud(x * 7, y * 7, 3) * 0.45
  return v > 0.5 ? [225, 232, 235, (v - 0.5) * 0.34] : [0, 0, 0, (0.5 - v) * 0.6]
}
/** Rouille: plaques irrégulières, bords orangés, coeur brun. */
const rust: Paint = (x, y) => {
  const c = cloud(x * 6.5, y * 6.5, 21)
  const f = noise(x * 85, y * 85, 22)
  const k = step(0.4, 0.62, c + (f - 0.5) * 0.16)
  const t = Math.min(1, Math.max(0, (c - 0.42) * 3 + (f - 0.5) * 0.7))
  return [186 - t * 96, 100 - t * 60, 48 - t * 32, k * (0.62 + f * 0.36)]
}
/** Garniture: liant brun, éclats de cuivre et d'acier. */
const friction: Paint = (x, y) => {
  const s = hash(Math.floor(x * 120), Math.floor(y * 120), 31)
  const m = noise(x * 60, y * 60, 32)
  const b = 62 + m * 44 + cloud(x * 8, y * 8, 33) * 26
  if (s > 0.955) return [214, 168, 112, 1]
  if (s > 0.915) return [172, 176, 176, 1]
  if (s < 0.07) return [28, 23, 20, 1]
  return [b * 1.12, b * 0.95, b * 0.8, 1]
}
/** Huile, suie, boue: voile sombre aux bords fondus. */
const grime: Paint = (x, y) => {
  const c = cloud(x * 4.6, y * 4.6, 41)
  const f = noise(x * 70, y * 70, 42)
  return [22 + f * 22, 16 + f * 15, 10 + f * 10, step(0.36, 0.66, c) * 0.84 + (f > 0.8 ? 0.12 : 0)]
}
/** Traces d'outil en travers d'un cylindre tourné. */
const lathe: Paint = (x, y) => {
  const v = noise(0, y * 130, 51) * 0.7 + noise(x * 3, y * 130, 52) * 0.3
  return v > 0.5 ? [255, 255, 255, (v - 0.5) * 0.55] : [0, 0, 0, (0.5 - v) * 0.6]
}

/** Dans l'ordre où la page en a besoin: le disque du premier écran d'abord. */
const materials: Array<{ id: string; size: number; f: Paint; face?: boolean }> = [
  { id: 'm-turned', size: 260, f: turned(false), face: true },
  { id: 'm-friction', size: 240, f: friction },
  { id: 'm-grain', size: 180, f: grain },
  { id: 'm-rust', size: 180, f: rust },
  { id: 'm-turned-w', size: 260, f: turned(true), face: true },
  { id: 'm-rubber', size: 180, f: rubber },
  { id: 'm-grime', size: 160, f: grime },
  { id: 'm-lathe', size: 160, f: lathe },
]

export function materialDefs(): string {
  return materials
    .map(({ id, face }) =>
      face
        ? `<pattern id="${id}" width="1" height="1" patternContentUnits="objectBoundingBox"><image data-mat="${id}" width="1" height="1" preserveAspectRatio="none"/></pattern>`
        : `<pattern id="${id}" width="100" height="100" patternUnits="userSpaceOnUse"><image data-mat="${id}" width="100" height="100" preserveAspectRatio="none"/></pattern>`,
    )
    .join('')
}

/** Peint une matière à la fois, entre deux images: le premier affichage n'attend pas. */
export function paintMaterials(): void {
  const queue = [...materials]
  const next = () => {
    const m = queue.shift()
    if (!m) return
    document.querySelector(`[data-mat="${m.id}"]`)?.setAttribute('href', paint(m.size, m.f))
    setTimeout(next, 24)
  }
  setTimeout(next, 60)
}
