// Les pièces, dessinées avec leur matière: acier tourné, fonte, caoutchouc, garniture, céramique, papier.
// Boîte 100 x 100. `worn` montre l'usure là où elle apparaît vraiment, `new` reste aux cotes.
import type { PartShape } from '../data/parts'
import { materialDefs } from './materials'

export type GState = 'worn' | 'new'

const n = (v: number) => Number(v.toFixed(2))
const range = (k: number) => Array.from({ length: k }, (_, i) => i)
const around = (k: number, r: number, f: (x: number, y: number, deg: number, i: number) => string, from = 0) =>
  range(k)
    .map((i) => {
      const a = (i / k) * Math.PI * 2 + from
      return f(n(50 + Math.cos(a) * r), n(50 + Math.sin(a) * r), n((a * 180) / Math.PI), i)
    })
    .join('')

const INK = '#15181a'
const EDGE = 'stroke="var(--part-edge)" stroke-width=".7"'

/** Dégradés et trames partagés par tous les dessins, posés une seule fois dans la page. */
export function artDefs(): string {
  const lin = (id: string, stops: Array<[number, string, number?]>, dir = 'x1="0" y1="0" x2="0" y2="1"') =>
    `<linearGradient id="${id}" ${dir}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('')}</linearGradient>`
  const across = 'x1="0" y1="0" x2="1" y2="0"'
  return `<svg class="art-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
  ${lin('g-steel', [[0, '#eef0f0'], [0.25, '#b3babd'], [0.55, '#868f94'], [0.75, '#a6aeb1'], [1, '#5d666b']])}
  ${lin('g-steel-h', [[0, '#6d767b'], [0.22, '#e9eced'], [0.5, '#a3abaf'], [0.8, '#7b848a'], [1, '#4c5459']], across)}
  ${lin('g-alu', [[0, '#fbfcfc'], [0.45, '#ccd2d4'], [1, '#8d969b']])}
  ${lin('g-alu-d', [[0, '#d5dadb'], [0.5, '#9fa8ac'], [1, '#697277']])}
  ${lin('g-cast', [[0, '#a5adb0'], [0.4, '#7c868b'], [1, '#4a5358']])}
  ${lin('g-rubber', [[0, '#4b5256'], [0.35, '#2b3033'], [1, '#17191b']])}
  ${lin('g-rubber-h', [[0, '#17191b'], [0.3, '#474e52'], [0.6, '#2b3033'], [1, '#121415']], across)}
  ${lin('g-friction', [[0, '#8a6f58'], [0.5, '#6c5645'], [1, '#453629']])}
  ${lin('g-friction-w', [[0, '#77706a'], [0.4, '#4a443f'], [1, '#2b2724']])}
  ${lin('g-ceramic', [[0, '#d3cfc5'], [0.3, '#ffffff'], [0.7, '#eceae3'], [1, '#b9b4a8']], across)}
  ${lin('g-pipe', [[0, '#e6e9e9'], [0.4, '#a3abaf'], [1, '#5d666b']])}
  ${lin('g-cell', [[0, '#a9d3c6'], [0.4, '#4d8f7e'], [1, '#2b6e60']])}
  ${lin('g-tank', [[0, '#e6ebe7'], [0.4, '#a9b7ae'], [1, '#5f6f66']])}
  ${lin('g-glass', [[0, '#5d6d75'], [0.35, '#2f3b41'], [1, '#141a1d']])}
  ${lin('g-nose', [[0, '#15181a', 0.34], [0.5, '#15181a', 0.08], [1, '#15181a', 0]], across)}
  ${lin('g-tail', [[0, '#15181a', 0], [0.55, '#15181a', 0.1], [1, '#15181a', 0.42]], across)}
  ${lin('g-chrome-h', [[0, '#3a4246'], [0.16, '#f7f9f9'], [0.3, '#cfd6d8'], [0.42, '#6b7479'], [0.5, '#2d3336'], [0.57, '#8d969b'], [0.8, '#eef1f1'], [1, '#4c5559']], across)}
  ${lin('g-chrome-v', [[0, '#7d868b'], [0.14, '#f4f6f6'], [0.32, '#c3cbce'], [0.5, '#6b7479'], [0.58, '#4a5358'], [0.7, '#99a2a6'], [0.9, '#5d666b'], [1, '#33393c']])}
  ${lin('g-cyl', [[0, '#000', 0.62], [0.16, '#000', 0.12], [0.24, '#fff', 0.5], [0.34, '#fff', 0.1], [0.5, '#000', 0], [0.86, '#000', 0.6], [1, '#000', 0.38]], across)}
  ${lin('g-under', [[0, '#000', 0.75], [0.35, '#000', 0.1], [0.8, '#000', 0], [1, '#000', 0.45]])}
  ${lin('g-plate', [[0, '#fff', 0.42], [0.3, '#fff', 0.1], [0.7, '#000', 0], [1, '#000', 0.45]])}
  ${lin('g-inset', [[0, '#000', 0.55], [0.14, '#000', 0.08], [0.85, '#000', 0], [1, '#fff', 0.14]])}
  <radialGradient id="g-inset-r" cx=".54" cy=".56" r=".5"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset=".88" stop-color="#000" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".75"/></radialGradient>
  <radialGradient id="g-well" cx=".52" cy=".53" r=".5"><stop offset=".7" stop-color="#000" stop-opacity=".75"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="g-ball" cx=".36" cy=".32" r=".72"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#cfd6d8"/><stop offset=".68" stop-color="#5b6468"/><stop offset=".88" stop-color="#23282b"/><stop offset="1" stop-color="#7d868b"/></radialGradient>
  ${materialDefs()}
  ${lin('g-side', [[0, '#15181a', 0.3], [0.45, '#15181a', 0.12], [1, '#15181a', 0]])}
  ${lin('g-led', [[0, '#ffffff'], [0.5, '#cfe0ea'], [1, '#5c7480']])}
  <radialGradient id="g-barrel"><stop offset="0" stop-color="#0a0c0d"/><stop offset=".72" stop-color="#101314"/><stop offset=".9" stop-color="#3b4448"/><stop offset="1" stop-color="#161a1c"/></radialGradient>
  ${lin('g-beam', [[0, '#ffe9b8', 0], [1, '#ffe9b8', 0.75]], across)}
  <radialGradient id="g-steel-r" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#f3f5f5"/><stop offset=".45" stop-color="#aeb6b9"/><stop offset="1" stop-color="#6c757a"/></radialGradient>
  <radialGradient id="g-lens" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="#c3cdd2"/><stop offset="1" stop-color="#3a4449"/></radialGradient>
  <radialGradient id="g-shadow"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".7" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <pattern id="p-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0 V5" stroke="var(--cut-line)" stroke-width="1.5" stroke-opacity=".6"/></pattern>
  </defs></svg>`
}

/* ------------------------------ Outils de dessin -------------------------- */
const ring = (x: number, y: number, r: number) => `M${n(x - r)} ${y}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`
const box = (x: number, y: number, w: number, h: number, r = 0) =>
  r ? `M${n(x + r)} ${y}h${n(w - 2 * r)}q${r} 0 ${r} ${r}v${n(h - 2 * r)}q0 ${r} ${-r} ${r}h${n(2 * r - w)}q${-r} 0 ${-r} ${-r}v${n(2 * r - h)}q0 ${-r} ${r} ${-r}Z` : `M${x} ${y}h${w}v${h}h${-w}Z`
/** Une forme et sa matière: couleur, puis grain, ombre ou rouille par-dessus. */
const solid = (d: string, fill: string, ...over: Array<[string, number] | false>) =>
  `<path d="${d}" fill="${fill}" fill-rule="evenodd" ${EDGE}/>${over.map((o) => (o ? `<path d="${d}" fill="url(#${o[0]})" fill-rule="evenodd" fill-opacity="${o[1]}"/>` : '')).join('')}`
const over = (d: string, id: string, o = 1) => `<path d="${d}" fill="url(#${id})" fill-rule="evenodd" fill-opacity="${o}"/>`
const line = (d: string, c: string, w: number, o = 1, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" ${more}/>`
/** Trou percé: fond noir et chanfrein éclairé en bas à droite. */
const hole = (x: number, y: number, r: number) =>
  `<circle cx="${n(x + r * 0.16)}" cy="${n(y + r * 0.2)}" r="${n(r * 1.08)}" fill="#e9eded" fill-opacity=".75"/><circle cx="${x}" cy="${y}" r="${r}" fill="#0c0f10"/>`
const bolt = (x: number, y: number, r: number, rusty = false) => {
  const hex = range(6)
    .map((i) => `${i ? 'L' : 'M'}${n(x + Math.cos((i * Math.PI) / 3 + 0.3) * r * 0.74)} ${n(y + Math.sin((i * Math.PI) / 3 + 0.3) * r * 0.74)}`)
    .join('')
  return `<circle cx="${n(x + 0.5)}" cy="${n(y + 0.7)}" r="${r}" fill="#000" fill-opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#m-turned)" stroke="${INK}" stroke-width=".4"/><path d="${hex}Z" fill="url(#g-alu)" stroke="${INK}" stroke-width=".5"/><circle cx="${x}" cy="${y}" r="${n(r * 0.42)}" fill="#fff" fill-opacity=".35"/>${rusty ? over(ring(x, y, r), 'm-rust', 0.9) : ''}`
}
/** Tube souple: du bord sombre vers la ligne de lumière. */
const tube = (d: string, w: number, tones: string[]) =>
  line(d, 'var(--part-edge)', w + 1.2) + tones.map((c, i) => line(d, c, n(w * (1 - i / tones.length)), 1, `transform="translate(${n(-i * w * 0.035)} ${n(-i * w * 0.035)})"`)).join('')
/** Graisse échappée: une grappe de gouttes qui se touchent, avec leur reflet. */
const grease = (drops: Array<[number, number, number]>) =>
  `<g>${drops.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${n(r + 0.5)}" fill="#1a1007"/>`).join('')}${drops.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#5f421a"/>`).join('')}${drops.map(([x, y, r]) => `<ellipse cx="${n(x - r * 0.3)}" cy="${n(y - r * 0.35)}" rx="${n(r * 0.42)}" ry="${n(r * 0.24)}" fill="#f0cf8c" fill-opacity=".75"/>`).join('')}</g>`
const drip = (x: number, y: number, h: number, c: string) =>
  `<path d="M${x} ${y}q${n(-h * 0.42)} ${n(h * 0.62)} 0 ${h}q${n(h * 0.42)} ${n(-h * 0.38)} 0 ${n(-h)}" fill="${c}" stroke="${INK}" stroke-opacity=".5" stroke-width=".5"/><circle cx="${n(x - h * 0.08)}" cy="${n(y + h * 0.62)}" r="${n(h * 0.07)}" fill="#fff" fill-opacity=".8"/>`

const shapes: Record<PartShape, (s: GState) => string> = {
  disc: (s) => {
    const w = s === 'worn'
    const holes = w
      ? ''
      : around(14, 38, (x, y) => hole(x, y, 1.35)) + around(14, 33, (x, y) => hole(x, y, 1.35), 0.15) + around(14, 28.200, (x, y) => hole(x, y, 1.35), 0.3)
    return `${solid(ring(52, 52.4, 45), '#4c5559', ['m-grain', 1], w && ['m-rust', 1])}
    ${around(44, 45, (x, y, d) => `<path d="M-3 0H-.7" transform="translate(${n(x + 2)} ${n(y + 2.4)}) rotate(${d})" stroke="#0c0f10" stroke-width="1.700"/>`)}
    ${solid(ring(50, 50, 45), w ? '#7d4a2b' : 'url(#g-steel-r)', w && ['m-rust', 1])}
    <circle cx="50" cy="50" r="${w ? 41.4 : 44.2}" fill="url(#m-turned${w ? '-w' : ''})" stroke="${INK}" stroke-opacity="${w ? 0.7 : 0.25}" stroke-width="${w ? 0.9 : 0.4}"/>
    ${w ? line('M50 50m-41.400 0a41.400 41.400 0 0 0 70 30', '#fff', 0.7, 0.5) + around(9, 35, (x, y, d, i) => `<path d="M-${2 + (i % 3)} 0l2 .8 l2 -1.200 l${1 + (i % 2)} .6" transform="translate(${x} ${y}) rotate(${d})" fill="none" stroke="#1a1412" stroke-width=".55"/>`, 0.4) : holes}
    <circle cx="50" cy="50" r="27" fill="url(#g-well)"/>
    ${solid(ring(50, 50, 22.4), w ? '#6f4528' : 'url(#g-cast)', ['m-grain', 1], w && ['m-rust', 1])}${line('M29.500 44A21.300 21.300 0 0 1 60 31.300', '#fff', 1, 0.55)}
    <circle cx="50" cy="50" r="18.600" fill="url(#${w ? 'm-turned-w' : 'm-turned'})" fill-opacity="${w ? 0.45 : 0.75}" stroke="${INK}" stroke-opacity=".5" stroke-width=".5"/>${w ? over(ring(50, 50, 18.6), 'm-rust', 0.85) : ''}
    ${around(5, 13.2, (x, y) => hole(x, y, 2.5), -Math.PI / 2)}${around(1, 13.2, (x, y) => hole(x, y, 1.1), -0.95)}
    ${hole(50, 50, 7.6)}<circle cx="50" cy="50" r="7" fill="var(--cut)" stroke="#0c0f10" stroke-width="1.400"/>`
  },
  pad: (s) => {
    const w = s === 'worn'
    const t = w ? 6 : 26
    const lining = `M12 43 Q50 14 88 43 L${w ? 87 : 85} ${42 + t} Q50 ${14 + t} ${w ? 13 : 15} ${42 + t} Z`
    const plate = 'M3.500 38.500 L9 37 Q10 35.600 12 34 Q50 7 88 34 Q90 35.600 91 37 L96.500 38.500 Q97.500 42 96.500 46 L90 45.400 Q50 15.800 10 45.400 L3.500 46 Q2.500 42 3.500 38.500 Z'
    return `${solid(lining, 'url(#m-friction)', ['g-under', w ? 1 : 0.75], w && ['m-grime', 0.9])}
    ${
      w
        ? line('M15 47.400Q50 20 85 47.400', '#e6e1d8', 0.9, 0.55) + line('M29 36l2.400 5.600M41 30.600l-1 5M61 31.600l-3 4.600M74 38l2.600 4.800', '#0c0a09', 0.9) + line('M29.600 36l2.400 5.600M61.600 31.600l-3 4.600', '#cfc6ba', 0.35, 0.6)
        : `<path d="M47.400 30.300Q50 30 52.600 30.300V54.600Q50 54.300 47.400 54.600Z" fill="#120e0b"/>${line('M53 31V54.400', '#d8bd9c', 0.6, 0.7)}<path d="M12 43L15 68L20 64.500L18.500 38.800Z" fill="#000" fill-opacity=".28"/><path d="M88 43L85 68L80 64.500L81.500 38.800Z" fill="#000" fill-opacity=".4"/>${line('M20 64.400Q50 41 80 64.400', '#e2c7a6', 0.6, 0.45)}`
    }
    ${solid(plate, w ? '#4a4d4d' : '#3a4144', ['g-plate', 1], ['m-grain', 0.9], w && ['m-rust', 0.95])}
    ${line('M11 35.600Q50 8.600 89 35.600', '#fff', 0.8, 0.65)}${line('M10 44.600Q50 15 90 44.600', '#000', 0.9, 0.5)}
    ${bolt(23.5, 32.4, 2.3, w)}${bolt(76.5, 32.4, 2.3, w)}
    ${w ? '' : `<text x="50" y="26.800" text-anchor="middle" font-size="4.200" font-family="var(--mono)" fill="#e4e8e8" fill-opacity=".85">2041 FF</text>${line('M89 33C96 26 91 17 97 9', '#111416', 2.4)}${line('M88.600 32.600C95.600 25.600 90.600 17 96.600 9', '#7d868b', 0.6)}`}`
  },
  belt: (s) => {
    const w = s === 'worn'
    const loop = 'M30 28 H70 A22 22 0 0 1 70 72 H30 A22 22 0 0 1 30 28 Z'
    const inner = 'M30 35.4 H70 A14.600 14.600 0 0 1 70 64.600 H30 A14.600 14.600 0 0 1 30 35.400 Z'
    const teeth = w ? '3.6 3.4 3.6 3.4 3.6 10.4 3.6 3.4 3.6 3.4' : '3.6 3.4'
    return `${line(inner, 'var(--part-edge)', 6.6, 0.9, `stroke-dasharray="${w ? '4.4 2.6 4.4 2.6 4.4 9.6 4.4 2.6 4.4 2.6' : '4.4 2.6'}" stroke-dashoffset=".4"`)}${line(inner, '#394246', 5.6, 1, `stroke-dasharray="${teeth}"`)}${line(inner, '#aeb7ba', 1, 0.9, `stroke-dasharray="1 ${w ? '6 1 6 1 13 1 6 1 6' : '6'}" stroke-dashoffset="-.4"`)}
    ${line(loop, 'var(--part-edge)', 10.4)}${line(loop, '#15191a', 9.4)}${line(loop, '#2a3033', 6.4)}${line(loop, 'url(#m-rubber)', 9.4)}
    ${line('M30 31.600H70A18.400 18.400 0 0 1 70 68.400H30A18.400 18.400 0 0 1 30 31.600Z', '#c9b48f', 0.7, w ? 0.9 : 0.55, 'stroke-dasharray="1.200 .8"')}
    ${line('M29 24.400H70A25.600 25.600 0 0 1 89 33', '#c3cbce', 1.1, 0.75)}${line('M12 40A22 22 0 0 1 24 27', '#8d969b', 1.3, 0.5)}
    ${
      w
        ? `${line(range(11).map((i) => `M${26 + i * 4.600} 23.600l${i % 2 ? 1 : -0.8} ${i % 3 ? 3.600 : 6.400}`).join(''), '#050606', 1.1)}${line(range(11).map((i) => `M${26.600 + i * 4.600} 23.600l${i % 2 ? 1 : -0.8} ${i % 3 ? 3.600 : 6.400}`).join(''), '#a9987a', 0.45)}${line(range(7).map((i) => `M${33 + i * 5.400} 76.400l${i % 2 ? -1.200 : 0.8} -${i % 2 ? 6 : 3.800}`).join(''), '#050606', 1.1)}${line('M90 57q6 2 7 9M89.600 60q5 4 3 11M88 63q3 6-2 12M91 54q7 0 9 5', '#dcc8a2', 0.6)}<path d="M84 60l7-1l-1 8l-6 4z" fill="#0b0d0e"/>`
        : line('M34 73.800H66', '#e8ecec', 1.7, 0.85, 'stroke-dasharray="6 1.600 2.400 1.600 8 1.600"')
    }`
  },
  pulley: (s) => {
    const w = s === 'worn'
    return `${solid(ring(51.6, 52, 43), '#3d4549', ['m-grain', 1])}${solid(ring(50, 50, 43), 'url(#g-steel-r)')}<circle cx="50" cy="50" r="42.400" fill="url(#m-turned${w ? '-w' : ''})"/>${w ? over(`${ring(50, 50, 42.4)}${ring(50, 50, 34)}`, 'm-rust', 0.9) : ''}
    ${line(ring(50, 50, 39.6), '#0c0f10', 0.8, 0.7)}${line(ring(50.300, 50.400, 38.600), '#fff', 0.6, 0.55)}
    <circle cx="50" cy="50" r="33" fill="url(#g-well)"/>${solid(ring(50, 50, 30.4), '#22272a', ['m-rubber', 1])}${line('M22.500 40A29.300 29.300 0 0 1 60 22.500', '#fff', 0.9, 0.3)}
    ${around(6, 25.6, (x, y) => hole(x, y, 2.500))}
    <g${w ? ' transform="translate(2.2 -1.6)"' : ''}><circle cx="50.800" cy="51.200" r="21" fill="#000" fill-opacity=".5"/><circle cx="50" cy="50" r="20.500" fill="url(#m-turned)" stroke="${INK}" stroke-width=".7"/><circle cx="50" cy="50" r="17.200" fill="#0f1213"/>
    ${around(9, 14, (x, y, _d, i) => (w && i === 2 ? '' : `<circle cx="${x}" cy="${y}" r="3.500" fill="url(#g-ball)"/><circle cx="${n(x - 1.1)}" cy="${n(y - 1.2)}" r=".8" fill="#fff"/>`))}
    <circle cx="50" cy="50" r="10.400" fill="url(#m-turned)" stroke="${INK}" stroke-width=".7"/></g>${bolt(w ? 52.200 : 50, w ? 48.400 : 50, 7.4, w)}
    ${w ? grease([[60, 60, 3.4], [64, 63, 4], [68, 68, 3.4], [67, 74, 2.4], [73, 72, 2.2], [76, 78, 1.8], [59, 66, 2.4], [70, 80, 1.3]]) : ''}`
  },
  clutch: (s) => {
    const w = s === 'worn'
    return `${solid(ring(51.2, 51.6, 45), '#2c2622')}${solid(`${ring(50, 50, 45)}${ring(50, 50, 29)}`, 'url(#m-friction)', w && ['m-grime', 1])}
    ${around(20, 37, (x, y, d) => `<path d="M-7.800 0H7.800" transform="translate(${x} ${y}) rotate(${d + 13})" stroke="#0d0a08" stroke-opacity="${w ? 0.55 : 0.95}" stroke-width="${w ? 0.7 : 1.7}"/>${w ? '' : `<path d="M-7.800 1H7.800" transform="translate(${x} ${y}) rotate(${d + 13})" stroke="#e2c7a6" stroke-opacity=".5" stroke-width=".4"/>`}`)}
    ${around(20, 40.4, (x, y) => `<circle cx="${x}" cy="${y}" r="1.700" fill="#0d0a08"/><circle cx="${x}" cy="${y}" r="1.100" fill="${w ? '#f3cf7d' : '#a47c36'}"/>`, 0.16)}${around(20, 33.4, (x, y) => `<circle cx="${x}" cy="${y}" r="1.700" fill="#0d0a08"/><circle cx="${x}" cy="${y}" r="1.100" fill="${w ? '#f3cf7d' : '#a47c36'}"/>`, 0.05)}
    ${line('M8 36A44.300 44.300 0 0 1 40 7', '#fff', 0.9, 0.4)}
    <circle cx="50" cy="50" r="31" fill="url(#g-well)"/><circle cx="50" cy="50" r="28.600" fill="url(#m-turned${w ? '-w' : ''})" stroke="${INK}" stroke-width=".7"/>${around(8, 26, (x, y) => bolt(x, y, 1.5))}
    ${around(4, 18, (x, y, d) => `<g transform="translate(${x} ${y}) rotate(${d + 90})"><rect x="-8.600" y="-4.800" width="17.200" height="9.600" rx="2.400" fill="#fff" fill-opacity=".5"/><rect x="-8.400" y="-4.900" width="16.800" height="9.200" rx="2.200" fill="#0b0e0f"/>${range(7).map((i) => `<path d="M${n(-6.800 + i * 2.200)} 3.400L${n(-5.800 + i * 2.200)} -3.400" stroke="${w ? '#6d4a30' : '#4c5559'}" stroke-width="2" stroke-linecap="round"/><path d="M${n(-7 + i * 2.200)} 2.200L${n(-6.200 + i * 2.200)} -2.800" stroke="${w ? '#c98f62' : '#f1f4f4'}" stroke-width=".8" stroke-linecap="round"/>`).join('')}</g>`, Math.PI / 4)}
    <circle cx="50" cy="50" r="12" fill="url(#g-well)"/><circle cx="50" cy="50" r="10" fill="url(#m-turned)" stroke="${INK}" stroke-width=".7"/>${around(16, 6.4, (x, y, d) => `<rect x="-1.500" y="-.7" width="3" height="1.400" transform="translate(${x} ${y}) rotate(${d})" fill="#dfe4e5" stroke="${INK}" stroke-width=".3"/>`)}<circle cx="50" cy="50" r="5.200" fill="var(--cut)" stroke="#0c0f10" stroke-width="1"/>
    ${w ? `<path d="M10 30A45 45 0 0 1 34 8L39 20.500A32 32 0 0 0 23 34Z" fill="#090706" fill-opacity=".6"/>${line('M86 66l-7-2.600l-1.400 5.600l-6-2M30 83l3-6l-4-3l3-5', '#0a0807', 1.2)}${line('M86.500 66.600l-7-2.600', '#e6dccd', 0.4)}` : ''}`
  },
  plug: (s) => {
    const w = s === 'worn'
    const cer = 'M43.400 12Q50 10.600 56.600 12L58.800 40H41.200Z'
    return `${solid(box(45.6, 3, 8.800, 9, 1.4), 'url(#g-chrome-h)', ['m-lathe', 1])}${line('M45.600 6h8.800', '#0c0f10', 0.7, 0.6)}
    ${solid(cer, '#efece4', ['g-cyl', 0.55])}${range(4).map((i) => `${solid(box(n(41.2 - i * 0.3), n(15 + i * 5.4), n(17.6 + i * 0.6), 3, 1.5), '#f6f4ee', ['g-cyl', 0.6])}<path d="M${n(42 - i * 0.3)} ${n(18.800 + i * 5.4)}h${n(16 + i * 0.6)}" stroke="#4a463c" stroke-opacity=".5" stroke-width=".9"/>`).join('')}
    ${w ? over(cer, 'm-grime', 0.5) : line('M42 37.600H58', 'var(--ille)', 1.3)}
    <path d="M32.500 43L36 41H64L67.500 43V52L64 54H36L32.500 52Z" fill="#7b848a" ${EDGE}/><path d="M32.500 43L36 41H42V54H36L32.500 52Z" fill="#59636a"/><path d="M42 41H58V54H42Z" fill="url(#g-alu)"/><path d="M58 41H64L67.500 43V52L64 54H58Z" fill="#6c757a"/>${over('M32.500 43L36 41H64L67.500 43V52L64 54H36L32.500 52Z', 'm-lathe', 0.9)}${line('M42 41.600Q50 43.600 58 41.600M42 53.400Q50 51.400 58 53.400', '#fff', 0.7, 0.8)}
    ${solid(box(36, 54, 28, 4, 1.4), '#c79a4b', ['g-cyl', 0.8])}
    ${solid(box(40.4, 58, 19.200, 22.600), '#a3abaf', ['g-cyl', 1])}${range(9).map((i) => `<path d="M39.600 ${n(60.600 + i * 2.400)}L60.400 ${n(59.200 + i * 2.400)}" stroke="#0c0f10" stroke-opacity=".8" stroke-width=".8"/><path d="M41 ${n(61.500 + i * 2.400)}L59 ${n(60.300 + i * 2.400)}" stroke="#fff" stroke-opacity=".45" stroke-width=".5"/>`).join('')}${line(range(9).map((i) => `M39.700 ${n(60.500 + i * 2.400)}l-.8.900l.8.700M60.300 ${n(59.200 + i * 2.400)}l.8.900l-.8.700`).join(''), 'var(--part-edge)', 0.6)}
    ${solid('M45.600 80.600H54.400L53.200 85.400H46.800Z', w ? '#2b2724' : '#f2efe7', ['g-cyl', 0.6])}<rect x="48.700" y="85.400" width="2.600" height="${w ? 2.6 : 4.4}" rx=".5" fill="#dfe3e4" stroke="${INK}" stroke-width=".5"/>
    <path d="M56 80.600H60.200V93.500Q60.200 96.600 57 96.600H46.400V93H55Q56 93 56 91.800Z" fill="${w ? '#554b44' : '#b4bcbf'}" ${EDGE}/>${line('M59.300 81V93Q59.300 95.700 56.600 95.700H47', '#fff', 0.6, w ? 0.25 : 0.7)}
    ${w ? `${over('M40.400 66H59.600V80.600H60.200V96.600H46V80.600H40.400Z', 'm-grime', 1)}${range(20).map((i) => `<circle cx="${n(43 + ((i * 7.300) % 18))}" cy="${n(80 + ((i * 4.700) % 15))}" r="${n(0.6 + (i % 4) * 0.4)}" fill="${i % 3 ? '#14110f' : '#3b342d'}"/>`).join('')}${over(box(33, 41, 34, 13), 'm-rust', 0.8)}` : ''}`
  },
  filter: (s) => {
    const w = s === 'worn'
    const k = 17
    const p = 62 / k
    return `${solid(box(11, 13, 78, 75, 6), '#1b1f21', ['m-rubber', 1])}${line('M14.500 86V20Q14.500 16.400 18 16.400H84', '#aeb7ba', 0.9, 0.6)}${line(box(15.6, 17.6, 68.800, 65.800, 3), '#000', 1.6, 0.6)}
    <path d="M19 21H81V80H19Z" fill="${w ? '#5a4f40' : '#e6d9b8'}"/>
    ${range(k).map((i) => `<path d="M${n(19 + i * p)} 21h${n(p * 0.46)}v59h${n(-p * 0.46)}z" fill="${w ? '#2b251e' : '#a8966c'}"/><path d="M${n(19 + (i + 0.46) * p)} 21h${n(p * 0.2)}v59h${n(-p * 0.2)}z" fill="${w ? '#40382d' : '#cfbf95'}"/><path d="M${n(19 + (i + 0.94) * p)} 21v59" stroke="#fffaf0" stroke-opacity="${w ? 0.14 : 0.95}" stroke-width=".7"/>`).join('')}
    ${range(3).map((i) => line(`M19 ${35 + i * 15}H81`, w ? '#1d1812' : '#8a7850', 1.1, 0.7) + line(`M19 ${35.8 + i * 15}H81`, '#fff', 0.4, w ? 0.1 : 0.7)).join('')}
    ${over('M19 21H81V80H19Z', 'g-inset', 1)}
    ${
      w
        ? `${over('M19 21H81V80H19Z', 'm-grime', 1)}${over('M19 21H81V80H19Z', 'm-grain', 0.8)}<path d="M30 67c5-8 14-7 18-2c-5 6-12 8-18 2Z" fill="#8f6a2a" stroke="#3a2a12" stroke-width=".6"/>${line('M30 67c7-2 12-2 18-2M36 66l3-4M41 65l3 4', '#3a2a12', 0.5)}<path d="M61 31c3-5 9-5 12 0c-4 4-8 4-12 0Z" fill="#6d5a2a" stroke="#2e2511" stroke-width=".6"/>${line('M61 31h12', '#2e2511', 0.5)}${line('M24 74l9-3M64 72l8 3M55 36l-7-5M26 30l5 4', '#a89468', 0.8)}`
        : `<text x="50" y="86.600" text-anchor="middle" font-size="3.600" font-family="var(--mono)" fill="#aeb7ba">PAPIER 248 x 186</text>`
    }`
  },
  tyre: (s) => {
    const w = s === 'worn'
    const Y = (f: number) => n(50 + 45 * Math.sin((f * Math.PI) / 180))
    const cols: Array<[number, number, number]> = [
      [22, 33, 5],
      [37.5, 47.5, 3.5],
      [52.5, 62.5, -3.5],
      [67, 78, -5],
    ]
    const step = 11
    const rows = range(15).map((i) => -80 + i * step)
    const blocks = rows
      .map((f) =>
        cols
          .map(([a, b, sl], c) => {
            const light = Math.cos(((f + 14) * Math.PI) / 180)
            const bald = w && c === 0
            const v = Math.round((bald ? 34 : 40) + light * (bald ? 14 : 44))
            const d = `M${a} ${Y(f)}L${b} ${Y(f + sl)}V${Y(f + sl + step * 0.8)}L${a} ${Y(f + step * 0.8)}Z`
            return `<path d="${d}" fill="rgb(${v} ${v + 4} ${v + 6})"/>${bald ? '' : `<path d="M${a} ${Y(f)}L${b} ${Y(f + sl)}" stroke="#dfe6e8" stroke-opacity="${n(Math.max(0, light) * 0.5)}" stroke-width=".6"/><path d="M${n(a + 2)} ${Y(f + step * 0.42)}L${n(b - 2)} ${Y(f + sl + step * 0.42)}" stroke="#07090a" stroke-width="${w ? 0.4 : 0.8}"/>`}`
          })
          .join(''),
      )
      .join('')
    const body = 'M26 3.500H74C80.500 4.500 83.600 16 84.800 32C85.800 44 85.800 56 84.800 68C83.600 84 80.500 95.500 74 96.500H26C19.500 95.500 16.400 84 15.200 68C14.200 56 14.200 44 15.200 32C16.400 16 19.500 4.500 26 3.500Z'
    return `${solid(body, '#101314')}<path d="M21.500 5H78.500V95H21.500Z" fill="#07090a"/>${blocks}
    ${line('M35.200 5V95M50 4.500V95.500M64.800 5V95', '#050607', w ? 1.6 : 3)}${w ? line('M35.200 30v3M50 44v3M50 66v3M64.800 30v3', 'var(--etiquette)', 1.8) : line('M35.200 47v5M50 47v5M64.800 47v5', '#434b4f', 2.4)}
    ${over(body, 'm-rubber', 1)}${over(body, 'g-cyl', 0.55)}<path d="${body}" fill="url(#g-inset)"/>
    ${line('M19 28C17.400 42 17.400 58 19 72M81 28C82.600 42 82.600 58 81 72', '#8d969b', 0.6, 0.6)}
    ${w ? `<path d="M22 24Q27 50 22 76L32 78Q36 50 32 22Z" fill="#3c3e3d"/>${over('M22 24Q27 50 22 76L32 78Q36 50 32 22Z', 'm-grain', 1)}<path d="M23.500 38Q27.500 50 24 64L31 63Q33.500 50 31 39Z" fill="#8f8266"/>${line(range(11).map((i) => `M24.600 ${n(39.500 + i * 2.300)}l7 .9`).join(''), '#e3d8bf', 0.5)}${line(range(5).map((i) => `M${26 + i * 1.500} 39v24`).join(''), '#4a4231', 0.4)}` : ''}`
  },
  shock: (s) => {
    const w = s === 'worn'
    const turns = 6
    const y0 = w ? 24 : 15
    const h = w ? 40 : 48
    const st = h / turns
    const wire = w ? ['#3a2a1f', '#8a6448', '#c79b78'] : ['#2b3134', '#a3abaf', '#ffffff']
    const seg = (i: number, front: boolean) => {
      const y = y0 + st * i + (w && i === 4 ? 2 : 0)
      const d = front ? `M30 ${n(y + st * 0.8)}C38 ${n(y + st * 0.95)} 62 ${n(y + st * 0.45)} 70 ${n(y + st * 0.3)}` : `M70 ${n(y + st * 0.3)}C62 ${n(y + st * 0.1)} 38 ${n(y - st * 0.05)} 30 ${n(y - st * 0.2)}`
      return front
        ? line(d, 'var(--part-edge)', 6.6, 1, 'stroke-linecap="round"') + line(d, wire[0], 5.8, 1, 'stroke-linecap="round"') + line(d, wire[1], 4, 1, 'stroke-linecap="round" transform="translate(-.2 -.6)"') + line(d, wire[2], 1.1, 0.95, 'stroke-linecap="round" transform="translate(-.4 -1.400)"')
        : line(d, '#0f1213', 5.4, 1, 'stroke-linecap="round"') + line(d, w ? '#4d3526' : '#4f585d', 3.2, 1, 'stroke-linecap="round"')
    }
    return `${range(turns).map((i) => seg(i, false)).join('')}
    ${solid(box(47, 3, 6, 46), 'url(#g-chrome-h)')}${line('M46.600 6h6.800M46.600 8.200h6.800M46.600 10.400h6.800', '#0c0f10', 0.6)}
    ${solid(box(44, y0, 12, 17, 2), '#1d2123', ['m-rubber', 1], ['g-cyl', 0.8])}${line(range(5).map((i) => `M43.600 ${n(y0 + 3 + i * 3)}h12.800`).join(''), '#000', 1, 0.7)}
    ${solid(box(40, 44, 20, 42, 3), w ? '#3b3833' : '#23282b', ['m-grain', 0.6], ['g-cyl', 1], w && ['m-rust', 0.8])}${line('M40 50h20', '#000', 0.7, 0.7)}
    ${range(turns).map((i) => seg(i, true)).join('')}
    ${solid(`M27 ${y0 - 3}Q50 ${y0 - 7} 73 ${y0 - 3}L70 ${y0 + 1.5}Q50 ${y0 - 2} 30 ${y0 + 1.5}Z`, 'url(#g-steel-h)', ['m-grain', 0.9], w && ['m-rust', 1])}${line(`M29 ${y0 - 3}Q50 ${y0 - 6.500} 71 ${y0 - 3}`, '#fff', 0.7, 0.7)}
    ${solid('M29 65Q50 69.500 71 65L67 70Q50 74 33 70Z', 'url(#g-steel-h)', ['m-grain', 0.9], w && ['m-rust', 1])}
    ${solid(ring(50, 91, 6.6), '#1b1f21', ['m-rubber', 1])}<circle cx="50" cy="91" r="4" fill="url(#m-turned)" stroke="${INK}" stroke-width=".5"/>${hole(50, 91, 2)}
    ${w ? `<path d="M40 70C43 76 41 81 43 88C46 90 48 82 50 76C52 85 55 84 58 88C60 80 58 74 60 70Z" fill="#120d09" fill-opacity=".85"/>${line('M44 73C46 78 44 82 45 85M55 74C54 79 57 81 57 85', '#c99a4c', 0.8, 0.8)}${drip(38, 89, 8, '#5d4420')}` : ''}`
  },
  hose: (s) => {
    const w = s === 'worn'
    const d = 'M14 86C14 50 28 35 50 33.500C71 32 86 34 86 12'
    const clamp = (x: number, y: number) =>
      `<g transform="translate(${x} ${y})"><path d="M-10.800 -2Q0 1.600 10.800 -2V4Q0 7.600 -10.800 4Z" fill="#000" fill-opacity=".45"/>${solid('M-10.800 -3.400Q0 .200 10.800 -3.400V2.600Q0 6.200 -10.800 2.600Z', 'url(#g-chrome-h)', w && ['m-rust', 0.9])}${line(range(8).map((i) => `M${n(-7.600 + i * 1.900)} -1.200l.8 3`).join(''), '#0c0f10', 0.7, 0.8)}${solid(box(6.6, -5, 7.4, 9.400, 1), 'url(#g-alu-d)')}<circle cx="10.300" cy="-.3" r="2.500" fill="url(#m-turned)" stroke="${INK}" stroke-width=".5"/><path d="M8.500 .5L12.100 -1.100" stroke="#0c0f10" stroke-width=".8"/></g>`
    return `${tube(d, 18, ['#0e1112', '#1b1f21', '#282e31', '#3a4246', '#59636a'])}${line(d, 'url(#m-rubber)', 17)}${line(d, '#d9e0e2', 0.9, 0.7, 'transform="translate(-4.600 -4.600)"')}
    ${line(d, '#fff', 15, 0.07, 'stroke-dasharray=".5 1.300"')}<ellipse cx="86" cy="12" rx="9" ry="2.600" fill="#0a0c0d" stroke="var(--part-edge)" stroke-width=".8"/><ellipse cx="86" cy="12.400" rx="5.600" ry="1.500" fill="#2b3134"/>
    ${clamp(14.2, 77)}${clamp(86, 21)}
    ${w ? `${line('M31 38l4.600 6l-2 5M42 28l2 7l-3 5M55 26l-2 6l4 6M68 27l3 6l-3 5M22 47l7 4M17 58l8 2', '#050606', 1.500)}${line('M31.700 38l4.600 6M42.700 28l2 7M55.700 26l-2 6M22.300 48l7 4', '#b59f78', 0.5)}<path d="M50 40C54 48 58 53 56 59.500C54 65 47 65 45.600 60C44.600 55 48 50 50 40Z" fill="#4d9a87" fill-opacity=".9" stroke="#1f4f43" stroke-width=".5"/>${line('M49 50C47.600 54 47.400 57 48.400 60', '#d9f2ea', 1.1, 0.8)}${drip(51, 70, 9, '#4d9a87')}` : ''}`
  },
  battery: (s) => {
    const w = s === 'worn'
    const term = (x: number, c: string) =>
      `${solid(`M${x - 9} 25h18v6h-18Z`, 'url(#g-steel-h)', ['m-grain', 0.9], w && ['m-rust', 0.6])}${solid(box(x - 4.4, 16, 8.800, 10, 2), 'url(#g-chrome-h)', ['m-lathe', 0.8])}<ellipse cx="${x}" cy="16.600" rx="4.400" ry="1.500" fill="#eef1f1" stroke="${INK}" stroke-width=".4"/><ellipse cx="${x}" cy="30.800" rx="9.600" ry="1.800" fill="none" stroke="${c}" stroke-width="1.600"/>${bolt(x + 7, 27.600, 2.2)}`
    return `${solid('M12 32L19 24H81L88 32Z', '#30373a', ['m-rubber', 1])}${range(6).map((i) => `<ellipse cx="${29 + i * 8.400}" cy="28.200" rx="2.900" ry="1.300" fill="#14181a" stroke="#5b6468" stroke-width=".5"/>`).join('')}
    ${solid(box(12, 32, 76, 53, 2.4), '#1c2022', ['m-rubber', 1])}<path d="M12 32H88V37H12Z" fill="#fff" fill-opacity=".1"/>${line('M13 32.800H87', '#c3cbce', 0.8, 0.7)}${line('M12 41H88', '#000', 1, 0.7)}${line('M12 41.900H88', '#fff', 0.4, 0.25)}${range(9).map((i) => line(`M${16 + i * 8.500} 78v6`, '#000', 1.600, 0.6) + line(`M${17.100 + i * 8.500} 78v6`, '#fff', 0.4, 0.2)).join('')}
    <path d="M17 45H83V74H17Z" fill="${w ? '#8b8778' : '#edeae0'}" stroke="${INK}" stroke-width=".5"/><path d="M17 45H83V51.500H17Z" fill="#23282b"/><text x="20" y="50" font-size="4.600" font-family="var(--mono)" fill="#f1f2f0">12 V  60 Ah  540 A</text>
    <text x="20" y="59" font-size="4" font-family="var(--mono)" fill="#23282b">EFB  242 x 175</text>${line('M20 63.500H52M20 67H46M20 70.500H50', '#23282b', 0.8, 0.55)}<rect x="62" y="55" width="17" height="15" fill="${w ? '#5a5850' : 'var(--ille)'}"/>${line('M66 62.500h9M70.500 58v9', '#fff', 1.6)}
    <path d="M36 25C36 18 64 18 64 25" fill="none" stroke="var(--part-edge)" stroke-width="4"/><path d="M36 25C36 18 64 18 64 25" fill="none" stroke="#2b3134" stroke-width="3"/>
    ${term(22, '#b4472f')}${term(78, '#4d565a')}
    ${w ? `${range(34).map((i) => { const a = i * 2.4; const r = 1.6 + Math.sqrt(i) * 1.7; return `<circle cx="${n(21 + Math.cos(a) * r)}" cy="${n(24.500 + Math.sin(a) * r * 0.72)}" r="${n(0.8 + ((i * 7) % 5) * 0.42)}" fill="${['#e8f3ef', '#bfe0d8', '#8fc4b8', '#d6ebe5'][i % 4]}" stroke="#5e8d84" stroke-width=".25"/>` }).join('')}${line('M14 34q2 9-.5 16M18 34q3 6 1 11', '#bfe0d8', 1.6, 0.8)}${over('M12 32H88V85H12Z', 'm-grime', 0.55)}` : ''}`
  },
  wiper: (s) => {
    const w = s === 'worn'
    return `<g transform="rotate(-24 50 50)">${tube('M50 30C62 24 78 20 97 18', 5, ['#15191a', '#2b3134', '#59636a'])}
    ${solid('M5 45Q50 33 95 45L95 49Q50 38 5 49Z', '#23282b', ['m-rubber', 1])}${line('M7 45.400Q50 33.800 93 45.400', '#c3cbce', 0.7, 0.8)}
    ${solid('M33 40.500L44 27H56L67 40.500L60 40.200L53 33H47L40 40.200Z', '#33393c', ['m-grain', 0.8])}${solid(box(42.6, 22, 14.800, 13, 2.4), '#2b3134', ['g-plate', 1])}<circle cx="50" cy="28.500" r="3.600" fill="url(#m-turned)" stroke="${INK}" stroke-width=".5"/>
    ${solid(box(2.6, 43, 6, 8, 1.6), '#15191a')}${solid(box(91.4, 43, 6, 8, 1.6), '#15191a')}
    ${
      w
        ? `${solid('M9 49Q28 43.600 43 43L45 49L41 53L36 48.600Q20 51 9 55Z M54 43.200Q74 44 91 49V54.500L80 52L78 57L70 50.600L56 48.600Z', '#17191a', ['m-rubber', 1])}${line('M36 48.600q5 8-2 17M41 53q3 5 1 9M78 57q4 4 2 11', '#17191a', 2)}${line('M36.600 49q5 8-2 16', '#8d969b', 0.4)}${line('M14 51l1 3M20 49.800l.6 3M27 48.300l1 3M62 47.500l-.6 2.600M85 51l1 3', '#a9987a', 0.6)}`
        : `${solid('M9 49Q50 38 91 49V52Q50 41 9 52Z', '#1d2123', ['m-rubber', 1])}<path d="M10 52Q50 41 90 52L89 57.500Q50 47 11 57.500Z" fill="#101314" stroke="var(--part-edge)" stroke-width=".5"/>${line('M11 56.600Q50 46 89 56.600', '#aeb7ba', 0.5)}`
    }</g>`
  },
  oilfilter: (s) => {
    const w = s === 'worn'
    const can = 'M22 27V80C22 88 34 93 50 93S78 88 78 80V27Z'
    return `${solid(can, w ? '#4a3c2c' : '#1f2a33', ['g-cyl', 1], ['m-grain', 0.5], w && ['m-rust', 0.7])}
    ${line('M22 34C22 40 78 40 78 34', '#000', 0.8, 0.7)}${line('M22 35.200C22 41.200 78 41.200 78 35.200', '#fff', 0.5, 0.35)}
    ${range(13).map((i) => { const x = 50 + 27.6 * Math.sin((-78 + i * 13) * (Math.PI / 180)); const b = 90.5 - Math.abs(i - 6) * 1.300; return line(`M${n(x)} ${n(b - 14)}V${n(b)}`, '#000', 1.3, 0.7) + line(`M${n(x + 0.9)} ${n(b - 14)}V${n(b)}`, '#fff', 0.5, 0.3) }).join('')}
    <ellipse cx="50" cy="27" rx="28.800" ry="9.600" fill="url(#g-steel-h)" ${EDGE}/><ellipse cx="50" cy="26.400" rx="25.600" ry="8" fill="#0f1213"/><ellipse cx="50" cy="26" rx="24" ry="7.300" fill="none" stroke="#2b3134" stroke-width="2.600"/><path d="M27 24.600C30 20 40 18.600 50 18.600" fill="none" stroke="#c3cbce" stroke-width=".7" stroke-opacity=".7"/>
    <ellipse cx="50" cy="26.400" rx="20" ry="5.900" fill="url(#g-steel-h)"/><ellipse cx="50" cy="26.400" rx="20" ry="5.900" fill="url(#m-grain)"/>${around(8, 14.6, (x, _y, _d, i) => `<ellipse cx="${x}" cy="${n(26.400 + Math.sin((i / 8) * Math.PI * 2) * 4.300)}" rx="1.700" ry=".9" fill="#0c0f10"/>`)}<ellipse cx="50" cy="26.400" rx="8" ry="2.700" fill="#0c0f10"/><path d="M42.600 27.200C44 29.400 56 29.400 57.400 27.200" fill="none" stroke="#dfe4e5" stroke-width=".8"/>
    ${w ? `${over(can, 'm-grime', 1)}<path d="M29 31C33 44 28 54 33 69C39 73 38 56 42 48C46 60 51 42 55 34Z" fill="#0a0705" fill-opacity=".9"/>${line('M32 37C34 47 31 55 34 65M44 38C44 44 43 46 43 47', '#c99a4c', 0.9, 0.75)}${drip(37, 90, 8, '#2a1c0e')}` : `<path d="M25 47.500C32 52.500 68 52.500 75 47.500V66.500C68 71.500 32 71.500 25 66.500Z" fill="#edeae0"/><path d="M25 47.500C32 52.500 68 52.500 75 47.500V52C68 57 32 57 25 52Z" fill="var(--ille)"/><text x="50" y="62.500" text-anchor="middle" font-size="5" font-family="var(--mono)" fill="#23282b">M20 x 1.5</text><text x="50" y="68" text-anchor="middle" font-size="3.600" font-family="var(--mono)" fill="#23282b">essence, diesel</text><path d="M25 47.500C32 52.500 68 52.500 75 47.500V66.500C68 71.500 32 71.500 25 66.500Z" fill="url(#g-cyl)" fill-opacity=".45"/>`}`
  },
  valve: (s) => {
    const w = s === 'worn'
    const base = 'M6 58Q6 55 9 55H91Q94 55 94 58V83Q94 86 91 86H9Q6 86 6 83Z'
    const port = (x: number) => `<ellipse cx="${x}" cy="71" rx="10" ry="12" fill="url(#g-alu-d)" stroke="${INK}" stroke-width=".6"/><ellipse cx="${x}" cy="71" rx="8" ry="10" fill="#0a0c0d"/><path d="M${x - 7} 75A8 10 0 0 0 ${x + 6} 78" fill="none" stroke="#7d868b" stroke-width="1.100" stroke-opacity="${w ? 0.2 : 0.8}"/>`
    return `${solid(base, 'url(#g-cast)', ['m-grain', 1], w && ['m-rust', 0.55])}${line('M8 57H92', '#fff', 0.9, 0.6)}${port(21)}${port(79)}
    ${solid(box(34, 43, 32, 21), 'url(#g-steel-h)', ['m-lathe', 1])}${line('M34 49H66M34 56H66', '#0c0f10', 0.6, 0.5)}
    ${solid('M27 15Q27 11 31 11H69Q73 11 73 15V40Q73 46 67 46H33Q27 46 27 40Z', '#23282b', ['g-plate', 1], ['m-rubber', 1])}${range(8).map((i) => line(`M${33 + i * 4.900} 16V40`, '#07090a', 2, 0.8) + line(`M${34.400 + i * 4.900} 16V40`, '#8d969b', 0.5, 0.5)).join('')}
    ${solid('M73 19H87Q89 19 89 21V33Q89 35 87 35H73Z', '#15191a', ['m-rubber', 1])}${line('M77 22v10M80.500 22v10M84 22v10', '#e7bd63', 1.1)}
    ${bolt(13, 60, 4)}${bolt(87, 60, 4)}${bolt(38, 80, 3)}${bolt(62, 80, 3)}
    ${w ? `${[21, 79].map((c) => range(22).map((i) => { const a = i * 2.4; const r = 2.4 + Math.sqrt(i) * 1.8; return `<circle cx="${n(c + Math.cos(a) * r)}" cy="${n(71 + Math.sin(a) * r * 1.15)}" r="${n(1.100 + (i % 4) * 0.6)}" fill="${['#0d0b0a', '#1c1815', '#2e2823'][i % 3]}"/>` }).join('')).join('')}${over(base, 'm-grime', 0.9)}${over(box(34, 43, 32, 21), 'm-grime', 1)}` : `<circle cx="50" cy="71" r="6" fill="url(#m-turned)" stroke="${INK}" stroke-width=".5"/>`}`
  },
  bushing: (s) => {
    const w = s === 'worn'
    const slot = 'M22 38Q50 19 78 38L72 44.500Q50 32 28 44.500Z M22 62Q50 81 78 62L72 55.500Q50 68 28 55.500Z'
    return `${solid(ring(52, 52.4, 42), '#4c5559', ['m-grain', 1], w && ['m-rust', 1])}${solid(ring(50, 50, 42), 'url(#g-steel-r)')}<circle cx="50" cy="50" r="41.500" fill="url(#m-turned${w ? '-w' : ''})"/>${w ? over(ring(50, 50, 41.5), 'm-rust', 1) : ''}
    ${solid(ring(50, 50, 36.4), '#1b1f21', ['m-rubber', 1])}<circle cx="50" cy="50" r="36.400" fill="url(#g-inset-r)"/>${line('M18.500 38A34.500 34.500 0 0 1 58 16.500', '#c3cbce', 1.2, 0.4)}
    <path d="${slot}" fill="#050606"/><path d="${slot}" transform="translate(.8 1)" fill="none" stroke="#7d868b" stroke-width=".7" stroke-opacity=".6"/>
    <g${w ? ' transform="translate(5 6)"' : ''}><circle cx="50.800" cy="51.400" r="16.400" fill="#000" fill-opacity=".5"/><circle cx="50" cy="50" r="15.600" fill="url(#m-turned)" stroke="${INK}" stroke-width=".7"/>${line(ring(50, 50, 12.8), '#0c0f10', 0.5, 0.5)}${hole(50, 50, 8)}<circle cx="50" cy="50" r="7.200" fill="var(--cut)" stroke="#0c0f10" stroke-width="1.200"/></g>
    ${w ? `${line('M36 47L22 42L25 50L14 53M62 62L74 68L71 76M58 37L68 28L64 21', '#030404', 2.4)}${line('M36.600 47.800L22.600 42.800L25.600 50.800M62.600 62.800L74.600 68.800M58.700 37.600L68.700 28.600', '#b59f78', 0.6)}` : `<text x="50" y="24" text-anchor="middle" font-size="4" font-family="var(--mono)" fill="#7d868b">HAUT</text>`}`
  },
  balljoint: (s) => {
    const w = s === 'worn'
    const boot = 'M32 59C30 48 39 45 42 39.500Q50 37.500 58 39.500C61 45 70 48 68 59Q50 64 32 59Z'
    return `${solid('M4 60Q3 57 7 57.500L40 61V87L7 79Q4 78 4 75Z', 'url(#g-cast)', ['m-grain', 1], w && ['m-rust', 1])}${line('M7 59L38 62.500', '#fff', 0.9, 0.6)}${bolt(14, 69, 4.4, w)}
    ${solid('M30 58Q50 63 70 58L73 82C73 92 27 92 27 82Z', 'url(#g-steel-h)', ['m-grain', 1], w && ['m-rust', 0.9])}${line('M28 80Q50 87 72 80', '#0c0f10', 0.8, 0.6)}${line('M28 81.200Q50 88.200 72 81.200', '#fff', 0.5, 0.5)}
    <g${w ? ' transform="rotate(13 50 62)"' : ''}>${solid('M43.500 50L45 14Q50 12 55 14L56.500 50Z', 'url(#g-chrome-h)')}${range(8).map((i) => line(`M44.400 ${n(17 + i * 2.300)}L55.600 ${n(15.600 + i * 2.300)}`, '#0c0f10', 0.7, 0.85)).join('')}<ellipse cx="50" cy="14" rx="5" ry="1.500" fill="#eef1f1" stroke="${INK}" stroke-width=".4"/></g>
    ${solid(boot, '#1b1f21', ['m-rubber', 1])}${line('M36 53.500Q50 58 64 53.500M39.600 48.500Q50 51.800 60.400 48.500', '#000', 1.6, 0.8)}${line('M36.500 51.800Q50 56 58 54M40.400 47Q48 49.300 54 48.800', '#c3cbce', 0.9, 0.6)}${line('M32.600 59.200Q50 64 67.400 59.200', '#aeb7ba', 1.3)}
    ${w ? `<path d="M40 58.500L45 45L50.500 51L55 42L59.500 59Z" fill="#050606"/><circle cx="51" cy="57" r="5" fill="url(#g-ball)"/>${grease([[46, 62, 3], [50, 65, 3.6], [55, 67, 3.2], [58, 72, 2.4], [52, 72, 2], [60, 78, 1.6], [47, 69, 1.5]])}` : ''}`
  },
  injector: (s) => {
    const w = s === 'worn'
    return `${solid(box(41, 3, 16, 13, 2.4), '#15191a', ['m-rubber', 1])}<ellipse cx="49" cy="4.600" rx="5.600" ry="1.300" fill="#050606"/>
    ${solid('M57 19L77 11.500Q80 10.500 80 13.500V24Q80 26.500 78 27L57 32Z', '#1b1f21', ['m-rubber', 1])}${line('M58 20L78 12.800', '#c3cbce', 0.8, 0.6)}<path d="M72 14.600V26.600L78 25V13Z" fill="#050606"/>${line('M74 16v8M76 15.500v8', '#e7bd63', 1)}
    ${solid(box(37, 16, 22, 27, 2.4), 'url(#g-chrome-h)', ['m-lathe', 1])}${line('M37 22H59M37 38H59', '#0c0f10', 0.7, 0.6)}<rect x="41" y="25" width="13" height="9" fill="#dfe3e4" stroke="${INK}" stroke-width=".4"/><text x="47.500" y="29" text-anchor="middle" font-size="3" font-family="var(--mono)" fill="#23282b">1600 b</text><text x="47.500" y="32.600" text-anchor="middle" font-size="3" font-family="var(--mono)" fill="#23282b">A7 K4</text>
    <path d="M32.500 45L35.500 43H60.500L63.500 45V52L60.500 54H35.500L32.500 52Z" fill="#6c757a" ${EDGE}/><path d="M41 43H55V54H41Z" fill="url(#g-alu)"/>${over('M32.500 45L35.500 43H60.500L63.500 45V52L60.500 54H35.500L32.500 52Z', 'm-lathe', 1)}
    ${solid(box(40.6, 54, 14.800, 23, 1), 'url(#g-chrome-h)', ['m-lathe', 0.8])}${solid(box(39, 59, 18, 4.400, 2.200), '#15191a', ['m-rubber', 1])}${solid(box(39.8, 73, 16.400, 3.400, 1), '#b5703a', ['g-cyl', 0.8])}
    ${solid('M43.600 77H52.400L51 87Q48 90.500 45 87Z', 'url(#g-chrome-h)')}<circle cx="46.400" cy="87" r=".5" fill="#050606"/><circle cx="49.600" cy="87" r=".5" fill="#050606"/>
    ${w ? `${over('M40 62H56V77H52.400L51 88H45L43.600 77H40Z', 'm-grime', 1)}<path d="M41 65C45 62 50 68 55.500 64V77H52.400L51 87Q48 90 45 87L43.600 77H41Z" fill="#0d0b0a" fill-opacity=".72"/>${drip(48, 88, 10, '#b98a35')}${line('M57 62q6 6 3 16', '#8a6a2e', 2)}${line('M57.500 62q5.500 6 2.600 14', '#f0cf8c', 0.6)}` : `<path d="M47 90L36 99.500H42Z M48 90.500L45 100H51Z M49 90L54 99.500H60Z" fill="var(--ille)" fill-opacity=".45"/>`}`
  },
  pump: (s) => {
    const w = s === 'worn'
    const body = 'M50 6C74 6 88 20 90 42L96 68Q96.500 71 93.500 71.600L79 74C72 86 62 92 48 92C24 92 8 74 8 50C8 24 26 6 50 6Z'
    return `<path d="${body}" transform="translate(1.500 2)" fill="#2f373a" ${EDGE}/>${solid(body, 'url(#g-cast)', ['m-grain', 1], w && ['m-rust', 0.5])}${line('M12 40C16 20 32 9 50 9C62 9 72 13 79 20', '#fff', 1.2, 0.5)}
    <circle cx="49" cy="50" r="33" fill="none" stroke="#0c0f10" stroke-width="1.800" stroke-opacity=".7"/><circle cx="49.400" cy="50.500" r="34" fill="none" stroke="#fff" stroke-width=".6" stroke-opacity=".45"/>
    ${bolt(20, 23, 4.6, w)}${bolt(79, 25, 4.6)}${bolt(16.500, 74, 4.6)}${bolt(70, 82, 4.6, w)}${bolt(88, 63, 3.6)}
    <circle cx="49" cy="50" r="29.500" fill="#0e1112"/><circle cx="49" cy="50" r="28" fill="url(#m-turned${w ? '-w' : ''})" fill-opacity=".5"/><circle cx="49" cy="50" r="29" fill="url(#g-inset-r)"/>
    ${range(8).map((i) => { const v = 'M52 43.500C60 42 67 34.500 66.500 25.500L69.500 27.500C71 37 63 46.500 53.500 48Z'; return `<g transform="rotate(${i * 45} 49 50)"><path d="${v}" transform="translate(1.200 1.800)" fill="#000" fill-opacity=".6"/><path d="${v}" fill="url(#g-alu)" stroke="${INK}" stroke-width=".6"/>${w && i < 4 ? over(v, 'm-rust') : ''}${line('M52.500 44C60.500 42.400 67.300 35 67 26.500', '#fff', 0.7, 0.8)}</g>` }).join('')}<circle cx="49" cy="50" r="10.500" fill="url(#m-turned)" stroke="${INK}" stroke-width=".6"/>
    ${bolt(49, 50, 7.6)}
    ${w ? `<path d="M49 57C44 69 50 77 46 91C52 95 56 85 56 75C60 69 56 63 54 57Z" fill="#4d9a87" fill-opacity=".85" stroke="#1f4f43" stroke-width=".5"/>${line('M50 62C48 72 52 78 49.500 88', '#d9f2ea', 1.200, 0.7)}${range(9).map((i) => `<circle cx="${n(42 + ((i * 5.300) % 9))}" cy="${n(66 + i * 2.600)}" r="${n(0.7 + (i % 3) * 0.5)}" fill="#d9f2ea" fill-opacity=".85"/>`).join('')}` : ''}`
  },
  dpf: (s) => {
    const w = s === 'worn'
    const can = 'M3 42.500H17C21 42 25 27 31 25.500H75C81 27 85 42 88 42.500H97V59H88C85 60 81 73 75 74.500H31C25 73 21 60 17 59H3Z'
    const core = 'M34 31H72Q74 50 72 69H34Q32 50 34 31Z'
    return `${solid(can, 'url(#g-chrome-v)', ['m-grain', 0.8], w && ['m-rust', 0.85])}<path d="M17 42.500C21 42 25 27 31 25.500V74.500C25 73 21 60 17 59Z" fill="#c98c4e" fill-opacity=".28"/><path d="M75 25.500C81 27 85 42 88 42.500V59C85 60 81 73 75 74.500Z" fill="#5b6fa0" fill-opacity=".24"/>
    ${line('M31 25.500Q29 50 31 74.500M75 25.500Q77 50 75 74.500', '#0c0f10', 1.200, 0.7)}${line('M32.200 26Q30.200 50 32.200 74', '#fff', 0.6, 0.6)}${line(range(12).map((i) => `M${n(76 + (i % 2) * 0.8)} ${27 + i * 4}l1.600 1.200`).join(''), '#3b3230', 0.9, 0.7)}
    <path d="${core}" fill="${w ? '#0d0b0a' : '#c9b48f'}" stroke="#0c0f10" stroke-width="1.400"/>${range(12).map((i) => `<path d="M34 ${n(32.500 + i * 3.200)}H72.600" stroke="${w ? '#2e2823' : '#8a7650'}" stroke-width="1.300"/>`).join('')}${range(12).map((i) => `<path d="M${n(35.500 + i * 3.200)} 31.500V68.500" stroke="${w ? '#1c1815' : '#6f5d3b'}" stroke-width=".7"/>`).join('')}<path d="${core}" fill="url(#g-inset)"/>${line('M35 70Q53 71 71.500 70', '#fff', 0.6, 0.6)}
    ${bolt(24, 38, 4)}${line('M24 34C23 22 34 21 39 12', 'var(--part-edge)', 3)}${line('M24 34C23 22 34 21 39 12', '#2b3134', 2.200)}
    ${solid(box(3, 40, 4, 21.500, 1), 'url(#g-chrome-v)', w && ['m-rust', 1])}${solid(box(93, 40, 4, 21.500, 1), 'url(#g-chrome-v)', w && ['m-rust', 0.7])}
    ${w ? `${range(34).map((i) => `<circle cx="${n(36 + ((i * 17.300) % 35))}" cy="${n(33 + ((i * 11.700) % 34))}" r="${n(0.9 + (i % 4) * 0.7)}" fill="${['#050404', '#181412', '#2a2420'][i % 3]}"/>`).join('')}${over('M3 42.500H17C21 42 25 27 31 25.500V74.500C25 73 21 60 17 59H3Z', 'm-grime', 1)}` : ''}`
  },
}

/** Une pièce, dans un <g>, centrée sur (x, y). */
export function glyph(shape: PartShape, state: GState, x = 0, y = 0, size = 100): string {
  return `<g class="glyph ${state}" transform="translate(${n(x - size / 2)} ${n(y - size / 2)}) scale(${n(size / 100)})" stroke-linejoin="round">${shapes[shape](state)}</g>`
}

/** Étiquette jaune « usé », accrochée à la pièce. */
export function wearTag(x: number, y: number, text = 'Usé'): string {
  const w = Math.max(44, 20 + text.length * 7.4)
  return `<g class="tag" transform="translate(${x} ${y})"><path class="tag-string" d="M7 9 C2 0 6 -9 14 -14"/><path d="M7 0 H${w} V18 H7 L0 9 Z"/><circle cx="8" cy="9" r="2.200"/><text x="15" y="13">${text}</text></g>`
}

/** Cote verticale, comme au pied à coulisse. */
export function dimension(x: number, y1: number, y2: number, text: string): string {
  return `<g class="dim"><path d="M${x - 5} ${y1} H${x + 5} M${x - 5} ${y2} H${x + 5} M${x} ${y1} V${y2}"/><text x="${x + 9}" y="${n((y1 + y2) / 2 + 4.500)}">${text}</text></g>`
}

/** Pièce seule dans son SVG (cartes du catalogue, établi). */
export function partSVG(shape: PartShape, state: GState, label: string): string {
  return `<svg viewBox="0 0 100 100" role="img" aria-label="${label}" class="part-svg ${state}">${glyph(shape, state, 50, 50, 96)}</svg>`
}
