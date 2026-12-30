// La voiture du site: une compacte surélevée d'aujourd'hui, dessin original sans marque, à l'échelle 1 unité = 5 mm.
// Empattement 2,64 m, longueur 4,32 m, pneus 205/45 R19. Deux couches superposées:
//   - la « peau »: carrosserie peinte, vitres, feux, roues;
//   - la « coupe »: moteur, embrayage, échappement, freins, suspensions, batterie.
// `carRig` les anime avec une vraie cinématique (roues, vilebrequin, tangage).
import type { ZoneId } from '../data/families'
import { dimension, glyph, wearTag } from './parts-art'

const n = (v: number) => Number(v.toFixed(2))
const range = (k: number) => Array.from({ length: k }, (_, i) => i)
const INK = '#15181a'

export const HUB = { front: 222, rear: 750, y: 294, r: 66 }

/* ---------------------------------- Zones --------------------------------- */
export interface ZoneMeta {
  id: ZoneId
  /** point d'ancrage de la ligne de renvoi */
  ax: number
  ay: number
  /** rectangle tactile: x, y, largeur, hauteur */
  hit: [number, number, number, number]
}
export const zoneMeta: ZoneMeta[] = [
  { id: 'moteur-distribution', ax: 250, ay: 316, hit: [134, 186, 176, 62] },
  { id: 'embrayage-boite', ax: 372, ay: 304, hit: [306, 236, 138, 70] },
  { id: 'echappement-fap', ax: 415, ay: 336, hit: [330, 308, 270, 36] },
  { id: 'hybride-gpl', ax: 642, ay: 312, hit: [590, 262, 96, 52] },
  { id: 'entretien', ax: 92, ay: 314, hit: [60, 200, 72, 116] },
  { id: 'freinage', ax: 222, ay: 330, hit: [184, 256, 78, 82] },
  { id: 'pneus-suspension', ax: 750, ay: 360, hit: [686, 186, 128, 174] },
]

/* --------------------------------- Contours ------------------------------- */
const BODY =
  'M66 322 C54 320 48 310 47 296 C45 276 45 252 48 234 C50 215 57 203 73 197 C122 181 212 171 296 165 C342 137 396 101 446 79 C500 60 610 53 706 61 C764 66 816 77 854 92 L870 100 L861 107 C873 124 883 142 889 157 C899 163 905 172 905 186 C909 214 910 252 906 286 C904 306 898 317 888 321 L872 328 L816.850 328 A75 75 0 1 0 683.150 328 L288.850 328 A75 75 0 1 0 155.150 328 Z'
const WELLS = `M155.150 329 A75.500 75.500 0 1 1 288.850 329 Z M683.150 329 A75.500 75.500 0 1 1 816.850 329 Z`

const GLASS_WIND = 'M314 163 C354 137 402 105 446 85 L459 88 C422 106 386 131 354 162 Z'
const GLASS_FRONT = 'M372 161 C402 131 434 108 464 95 C498 83 534 78 570 76 L576 154.500 Z'
const GLASS_REAR = 'M588 154 L582 75.600 C640 74 696 77 736 83.500 L764 147.500 Z'
const GLASS_QUARTER = 'M776 146.800 L750 86 C790 93 820 103 836 114 C840 123 834 134 814 143 Z'
/** Vitrage d'un seul tenant: les montants sont noir brillant, le toit paraît flotter. */
const DLO = 'M360 164 C394 129 430 104 463 90 C520 70 640 66 738 78 C792 86 836 101 847 113 C852 125 840 140 816 147.500 C660 154 480 160 360 164 Z'
const ROOF = 'M446 79 C500 60 610 53 706 61 C764 66 816 77 854 92 L870 100 L861 107 C852 105 845 106 846 112 C836 101 792 86 738 78 C640 66 520 70 463 90 L452 88 Z'
const CREASE = 'M74 213 C190 190 380 183 560 181 C700 179 810 179 904 186'

/* ----------------------------------- Roue --------------------------------- */
// Jante de 19 pouces, cinq branches en aile de turbine: face diamantée, flancs noirs
const spokes = range(5)
  .map(
    (i) => `<g transform="rotate(${i * 72})">
      <path d="M-7.500 -7 C-12 -22 -15 -35 -18.500 -44.800 A48.500 48.500 0 0 1 12 -47 C7 -35 5.500 -22 6.500 -7 Z" fill="#14181a"/>
      <path d="M-5.500 -8 C-9 -22 -11.500 -34 -14.600 -46.200 L-5 -48.200 C-4.500 -36 -2.500 -22 -.6 -9 Z" fill="url(#g-alu)" stroke="${INK}" stroke-width=".6"/>
      <path d="M1.800 -9 C1.400 -22 3 -35 6.500 -48 L11.200 -47 C6.800 -35 5.200 -22 5.400 -8 Z" fill="url(#g-alu-d)" stroke="${INK}" stroke-width=".6"/>
      <path d="M-5.200 -11 C-8 -23 -10.500 -34 -13 -44" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".9"/>
      <circle cx="0" cy="-12.400" r="1.700" fill="#2a2f32" stroke="#8d969b" stroke-width=".5"/>
    </g>`,
  )
  .join('')

const discFace = (r: number) =>
  `<circle r="${r}" fill="url(#g-steel-r)" stroke="${INK}" stroke-width=".9"/>
   <circle r="${r - 3.5}" fill="none" stroke="#4e575c" stroke-width=".5"/><circle r="${r - 8}" fill="none" stroke="#6b7479" stroke-width=".5"/>
   ${range(12).map((i) => `<g transform="rotate(${i * 30})"><circle cy="${-(r - 4.6)}" r="1" fill="#23282b"/><circle cx="2.4" cy="${-(r - 9.4)}" r="1" fill="#23282b"/></g>`).join('')}
   <circle r="13" fill="#59636a" stroke="${INK}" stroke-width=".8"/>${range(5).map((i) => `<circle transform="rotate(${i * 72})" cy="-8.6" r="1.7" fill="#cfd4d6" stroke="${INK}" stroke-width=".5"/>`).join('')}<circle r="4.4" fill="#2a2f32"/>`

/** Étrier: secteur d'anneau, côté arrière de la roue. Il ne tourne pas. */
const caliper = (side: 1 | -1, k = 1) =>
  `<g class="caliper" transform="scale(${side * k} ${k})"><path d="M20 -26 C30 -19 36 -8 36.5 3 L25 5.5 C24.5 -4 20.5 -11 13.5 -16 Z" fill="var(--enseigne)" stroke="${INK}" stroke-width="1"/><path d="M22 -21 C28 -15 32 -7 33 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/><circle cx="20" cy="-19" r="1.7" fill="${INK}"/><circle cx="31" cy="1" r="1.7" fill="${INK}"/></g>`

function wheel(cx: number, uid: string, front: boolean): string {
  return `<g class="whl" transform="translate(${cx} ${HUB.y})"><g class="whl-in">
    <circle r="66" fill="#191c1d" stroke="var(--tyre-edge)" stroke-width="1.3"/>
    <g data-rot>
      <circle r="64.500" fill="none" stroke="#090b0c" stroke-width="2.800" stroke-dasharray="3.700 2.056"/>
      <path id="tw-${uid}" d="M0 -55.200 A55.200 55.200 0 1 1 -.01 -55.200" fill="none"/>
      <text class="tyre-txt"><textPath href="#tw-${uid}" startOffset="4%">205/45 R19 88V</textPath></text>
      <text class="tyre-txt"><textPath href="#tw-${uid}" startOffset="54%">205/45 R19 88V</textPath></text>
    </g>
    <circle r="61.800" fill="none" stroke="#33393c" stroke-width=".8"/><circle r="52.600" fill="none" stroke="#33393c" stroke-width="1"/>
    <circle r="50.500" fill="#0a0c0d"/><circle r="47" fill="url(#g-barrel)"/>
    <g data-rot>${discFace(front ? 36 : 33)}</g>
    ${caliper(front ? 1 : -1, front ? 1.16 : 1.06)}
    <g data-rot>
      <circle r="48.600" fill="none" stroke="url(#g-alu)" stroke-width="2.600"/><circle r="50" fill="none" stroke="${INK}" stroke-width=".8"/><circle r="47.200" fill="none" stroke="${INK}" stroke-width=".7"/>
      ${spokes}
      <circle r="9" fill="#14181a" stroke="#8d969b" stroke-width=".8"/><circle r="5.600" fill="url(#g-alu)"/><circle r="3.200" fill="#23282a"/>
    </g>
    <path d="M-46 -47 A65 65 0 0 1 46 -47 L38 -38 A53.500 53.500 0 0 0 -38 -38 Z" fill="#fff" fill-opacity=".08"/>
  </g></g>`
}

/* ------------------------------- La peau ---------------------------------- */
const gap = (d: string) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1" transform="translate(1.3 .6)"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="1.5"/>`

function skin(uid: string): string {
  const arch = (cx: number) => `<path d="M${cx - 69} 328 A77.500 77.500 0 1 1 ${cx + 69} 328" fill="none" stroke="#14181a" stroke-width="9"/><path d="M${cx - 73.500} 327 A81.500 81.500 0 1 1 ${cx + 73.500} 327" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1"/><path d="M${cx - 30} ${HUB.y - 74} A80 80 0 0 1 ${cx + 40} ${HUB.y - 70}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.600"/>`
  return `
  <path d="${WELLS}" fill="#0a0c0d"/>
  <path d="${BODY}" fill="url(#paint-${uid})" stroke="${INK}" stroke-width="1.800" stroke-linejoin="round"/>
  <g clip-path="url(#body-${uid})">
    <!-- capot -->
    <path d="M73 197 C122 181 212 171 296 165 L334 168 C250 172 160 184 96 203 Z" fill="#fff" fill-opacity=".42"/>
    <path d="M118 193 C180 182 250 176 318 172" fill="none" stroke="${INK}" stroke-opacity=".18" stroke-width="3"/>
    <!-- épaule, creux de porte, bas de caisse -->
    <path d="${CREASE} L905 206 C800 199 690 203 560 208 C400 215 240 224 90 250 Z" fill="url(#g-side)"/>
    <path d="${CREASE}" fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="2"/>
    <path d="M300 306 C380 262 540 240 684 250 L690 262 C560 254 420 276 320 318 Z" fill="#fff" fill-opacity=".2"/>
    <path d="M300 306 C380 262 540 240 684 250" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.300"/>
    <path d="M312 318 C420 278 560 258 692 266 L692 330 H300 Z" fill="${INK}" fill-opacity=".2"/>
    <path d="M824 226 C856 220 884 220 908 224 L908 262 C880 256 850 258 832 268 Z" fill="${INK}" fill-opacity=".12"/><path d="M824 226 C856 220 884 220 908 224" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.200"/>
    <rect x="40" y="180" width="86" height="150" fill="url(#g-nose)"/><rect x="826" y="90" width="90" height="250" fill="url(#g-tail)"/>
    <!-- protections noires -->
    <path d="M288 309 C420 304 560 304 684 309 L690 332 H280 Z" fill="#16191b"/><path d="M288 309 C420 304 560 304 684 309" fill="none" stroke="#fff" stroke-opacity=".3"/><path d="M300 319 H676" stroke="#c9cfd1" stroke-opacity=".55" stroke-width="1.600"/>
    <path d="M42 302 C80 307 118 308 150 305 L160 336 H42 Z" fill="#16191b"/><path d="M52 314 H142" stroke="#c9cfd1" stroke-opacity=".6" stroke-width="2"/>
    <path d="M814 303 C850 306 880 302 912 294 V336 H806 Z" fill="#16191b"/><path d="M826 314 C850 315 876 313 900 308" stroke="#c9cfd1" stroke-opacity=".6" stroke-width="2" fill="none"/>
  </g>
  ${arch(HUB.front)}${arch(HUB.rear)}
  <!-- toit noir et vitrage -->
  <path d="${ROOF}" fill="#121517" stroke="${INK}" stroke-width="1.400"/><path d="M462 79 C530 63 640 59 712 66 C766 71 812 80 846 93" fill="none" stroke="#dfe6e8" stroke-opacity=".6" stroke-width="2.200"/>
  <path d="${DLO}" fill="#0c0f11" stroke="${INK}" stroke-width="1.200"/>
  <path d="M298 166 C344 137 398 101 446 79 L470 88 C432 104 394 130 360 166 Z" fill="#121517"/>
  <g><path d="${GLASS_WIND}" fill="url(#g-glass)" stroke="${INK}"/><path d="${GLASS_FRONT}" fill="url(#g-glass)"/><path d="${GLASS_REAR}" fill="url(#g-glass)"/><path d="${GLASS_QUARTER}" fill="url(#g-glass)"/></g>
  <g clip-path="url(#glass-${uid})">
    <path d="M494 164 L498 128 C499 121 503 118 509 118 L518 118 C524 118 527 122 527 128 L531 164 Z M506 118 L507 110 C507 104 510 101 515 101 C521 101 523 105 523 110 L522 118 Z" fill="#070a0b" fill-opacity=".75"/>
    <path d="M664 164 L668 130 C669 123 672 121 677 121 L686 121 C691 121 694 124 695 130 L700 164 Z M674 121 V114 C674 109 677 106 681 106 C686 106 688 110 688 114 V121 Z" fill="#070a0b" fill-opacity=".75"/>
    <path d="M422 164 C424 150 432 140 441 138" fill="none" stroke="#070a0b" stroke-width="4" stroke-opacity=".85"/>
    <path d="M404 166 L484 70 L540 70 L452 166 Z" fill="#fff" fill-opacity=".13"/><path d="M466 166 L554 70 L562 70 L474 166 Z M640 160 L690 70 L716 70 L664 160 Z" fill="#fff" fill-opacity=".09"/>
    <path d="M360 160 C480 150 660 146 850 128 L850 160 Z" fill="#9fb4bc" fill-opacity=".14"/>
  </g>
  <path d="M362 163.500 C480 159.500 660 153.500 815 147" fill="none" stroke="#cfd6d8" stroke-width="1.700"/>
  <!-- joints de carrosserie -->
  ${gap('M344 166 C338 194 335 250 343 292 C345 302 349 307 355 308')}
  ${gap('M580 158 C584 200 584 262 581 305')}
  ${gap('M768 151 C772 178 768 200 757 212 C724 217 694 240 680 276 C676 288 675 298 674 306')}
  ${gap('M344 170 C290 171 214 179 150 190')}
  ${gap('M56 243 C84 246 116 242 146 230')}
  ${gap('M850 152 C862 164 868 172 871 180')}
  ${gap('M852 208 C848 226 848 242 852 254 C868 256 888 254 908 248')}
  <!-- poignées affleurantes -->
  ${[520, 700].map((x) => `<path d="M${x} 194.500 l46 -1 a4.400 4.400 0 0 1 0 8.800 l-46 1 a4.400 4.400 0 0 1 0 -8.800 Z" fill="${INK}" fill-opacity=".32"/><path d="M${x} 195.700 l46 -1 a3.200 3.200 0 0 1 0 6.400 l-46 1 a3.200 3.200 0 0 1 0 -6.400 Z" fill="url(#paint-${uid})" stroke="${INK}" stroke-width=".7"/><path d="M${x} 197 l46 -1" stroke="#fff" stroke-opacity=".7"/>`).join('')}
  <rect x="800" y="192" width="30" height="23" rx="3" fill="none" stroke="${INK}" stroke-width="1.100"/><path d="M801 193 h28" stroke="#fff" stroke-opacity=".5" transform="translate(0 -1.500)"/>
  <!-- rétroviseur posé sur la porte -->
  <path d="M378 162 L372 152 L384 151 L390 161 Z" fill="#121517"/><path d="M350 139 C348 147 352 153 361 153.500 L392 152 C398 150 398 142 393 138.500 C382 134 358 134 350 139 Z" fill="#121517" stroke="${INK}" stroke-width="1.200"/><path d="M354 139.500 C364 136.500 380 136.500 389 140" stroke="#dfe6e8" stroke-opacity=".75" fill="none" stroke-width="1.400"/><path d="M352 148 h24" stroke="#ffb066" stroke-width="1.700"/>
  <!-- projecteur: lame à LED et signature verticale -->
  <path d="M51 219 C56 209 66 204 80 201 L150 188 C150 195 142 201 126 205 L72 217 C62 220 54 222 51 219 Z" fill="#0b0e10" stroke="${INK}" stroke-width="1.200"/>
  ${range(4).map((i) => `<rect x="${n(74 + i * 13)}" y="${n(205.4 - i * 2.7)}" width="9" height="6.200" rx="1.200" transform="rotate(-12 ${n(74 + i * 13)} ${n(205.4 - i * 2.7)})" fill="url(#g-led)" stroke="#59636a" stroke-width=".6"/>`).join('')}
  <path class="car-drl" d="M52 220 C58 210 68 205.500 82 202.600 L149 189.400" fill="none" stroke="#fdfcf4" stroke-width="2.300" stroke-linecap="round"/>
  <path class="car-drl" d="M52.500 226 C51 238 51 250 52.500 264" fill="none" stroke="#fdfcf4" stroke-width="3" stroke-linecap="round"/>
  <path d="M51 217 C60 206 72 202 88 199 L150 187" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="7"/>
  <!-- prises d'air -->
  <path d="M66 258 L84 256 C88 270 90 284 90 298 L70 299 C66 286 65 272 66 258 Z" fill="#0b0e10" stroke="${INK}"/><path d="M72 262 L75 295 M79 261 L83 294" stroke="#444c50" stroke-width="1.200"/>
  <path d="M47 276 L62 277 L64 300 L49 299 Z" fill="#0b0e10"/><path d="M47 282 h15 M48 288 h15 M48 294 h16" stroke="#444c50"/>
  <!-- feu arrière: bandeau -->
  <path d="M822 178 C850 173 880 172 903 177 C905 182 906 187 905 192 C880 187 850 187 828 190 C822 189 819 181 822 178 Z" fill="#3d0f0a" stroke="${INK}" stroke-width="1.200"/><path class="car-tail" d="M829 183.500 C854 179.500 880 179 903 183.500" fill="none" stroke="#ff5a3a" stroke-width="3.400" stroke-linecap="round"/><path d="M833 182.600 C854 179.500 880 179.200 901 183" fill="none" stroke="#ffc4b0" stroke-width=".9"/>
  <path d="M884 268 h24 v5.500 h-24 Z" fill="#8c2f20"/>
  <path d="M854 92 L870 100 L861 107 L840 98 Z" fill="#0c0f11" stroke="${INK}"/><path d="M850 95.500 L865 101" stroke="#ff5a3a" stroke-width="1.700"/>
  <path d="M768 69 C774 60 788 57 794 60 L798 73 Z" fill="#121517" stroke="${INK}"/>`
}

/* ------------------------------- La coupe --------------------------------- */
const CYL = [180, 214, 248, 282]
const CRANK_Y = 282
const CRANK_R = 12
const ROD = 34
const PHASE = [0, Math.PI, Math.PI, 0]
const pinY = (th: number) => CRANK_Y - (CRANK_R * Math.cos(th) + Math.sqrt(ROD * ROD - (CRANK_R * Math.sin(th)) ** 2))

function engine(): string {
  const cyl = CYL.map((x, i) => {
    const y = pinY(PHASE[i])
    return `<rect x="${x - 13.5}" y="222" width="27" height="40" fill="var(--bore)" stroke="${INK}" stroke-width=".8"/>
      <rect class="burn" data-burn="${i}" x="${x - 13}" y="222" width="26" height="9" fill="var(--enseigne)" opacity="0"/>
      <path data-rod="${i}" d="M${x} ${n(y)} L${x} ${CRANK_Y}" stroke="#9aa3a8" stroke-width="6" stroke-linecap="round"/>
      <g data-piston="${i}" transform="translate(${x} ${n(y)})"><rect x="-13" y="-9" width="26" height="16" rx="1.5" fill="url(#g-alu)" stroke="${INK}" stroke-width=".9"/><path d="M-13 -6 H13 M-13 -3.4 H13" stroke="${INK}" stroke-width=".9"/><circle r="2.8" fill="#4e575c" stroke="${INK}" stroke-width=".6"/></g>`
  }).join('')
  const valves = CYL.map(
    (x) => `<path d="M${x - 6.5} 204 V220 M${x + 6.5} 204 V220" stroke="#dfe3e4" stroke-width="1.8"/><path d="M${x - 11} 221.4 h9 M${x + 2} 221.4 h9" stroke="#dfe3e4" stroke-width="2.4"/><path d="M${x - 9} 207 h5 M${x - 9} 210 h5 M${x + 4} 207 h5 M${x + 4} 210 h5" stroke="#59636a" stroke-width="1"/>
    <ellipse cx="${x - 6.5}" cy="201" rx="4.4" ry="3.2" fill="#8d969b" stroke="${INK}" stroke-width=".7"/><ellipse cx="${x + 6.5}" cy="200" rx="4.4" ry="3.2" fill="#8d969b" stroke="${INK}" stroke-width=".7"/>`,
  ).join('')
  return `<g class="zl">
    <path class="zo" d="M160 196 C164 190 172 188 180 187 L292 181 C300 181 304 186 304 194 L304 262 L310 298 L300 316 L176 318 L160 300 Z" fill="url(#g-cast)" stroke="${INK}" stroke-width="1.6"/>
    <path d="M162 222 H304 M162 264 H305" stroke="${INK}" stroke-opacity=".6"/>
    <path d="M168 198 H298" stroke="#6b7479" stroke-width="3"/>
    ${valves}${cyl}
    <rect x="162" y="${CRANK_Y - 2.5}" width="146" height="5" fill="#737d82" stroke="${INK}" stroke-width=".7"/>
    ${CYL.map((x, i) => `<rect data-web="${i}" x="${x - 5}" y="${n(CRANK_Y + (PHASE[i] ? 0 : -14))}" width="10" height="14" rx="3" fill="#59636a" stroke="${INK}" stroke-width=".7"/>`).join('')}
    <path d="M170 302 H303 L298 314 L178 316 Z" fill="#b98a35" fill-opacity=".75"/><path d="M170 302 q8 -2.4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#e7bd63" stroke-width="1"/>
    <rect x="246" y="174" width="15" height="8" rx="2" fill="#2a2f32" stroke="${INK}"/>
    <rect class="zo" x="141" y="194" width="16" height="98" rx="4" fill="#2a2f32" fill-opacity=".9" stroke="${INK}" stroke-width="1.3"/>
    <path class="belt-run" d="M149 200 V286" stroke="#0c0e0f" stroke-width="7"/><path class="belt-run" data-flow="moteur" d="M149 200 V286" stroke="#a9b1b5" stroke-width="5" stroke-dasharray="2.2 2.6"/>
    <rect x="140" y="196" width="19" height="12" rx="2" fill="url(#g-steel)" stroke="${INK}"/><rect x="139" y="276" width="21" height="13" rx="2" fill="url(#g-steel)" stroke="${INK}"/><rect x="143" y="238" width="9" height="10" rx="2" fill="url(#g-steel)" stroke="${INK}"/>
  </g>`
}

function gearbox(): string {
  const gear = (x: number, cy: number, r: number, w = 9) =>
    `<rect x="${x}" y="${cy - r}" width="${w}" height="${r * 2}" rx="1" fill="url(#g-steel)" stroke="${INK}" stroke-width=".8"/>${range(Math.floor(r / 2)).map((i) => `<path d="M${x} ${n(cy - r + 2 + i * 4)} h${w}" stroke="${INK}" stroke-opacity=".45" stroke-width=".7"/>`).join('')}`
  return `<g class="zl">
    <path class="zo" d="M312 246 L344 256 L436 258 C444 260 446 268 446 278 C446 294 440 302 430 303 L346 306 L314 316 Z" fill="url(#g-cast)" stroke="${INK}" stroke-width="1.6"/>
    <path d="M318 250 L344 260 V302 L318 311 Z" fill="var(--bore)" stroke="${INK}" stroke-width=".8"/>
    <rect x="313" y="250" width="6" height="62" fill="url(#g-steel)" stroke="${INK}"/>
    <g data-clutch><rect x="321" y="257" width="4" height="48" fill="#a27248" stroke="${INK}" stroke-width=".7"/><rect x="327" y="260" width="5" height="42" rx="1" fill="#737d82" stroke="${INK}" stroke-width=".7"/><path d="M332 268 L341 276 M332 294 L341 286" stroke="#b7bec1" stroke-width="2"/></g>
    <rect x="350" y="263" width="88" height="37" rx="2" fill="var(--bore)" stroke="${INK}" stroke-width=".8"/>
    <path d="M320 281 H440" stroke="#9aa3a8" stroke-width="4"/><path d="M352 293 H452" stroke="#9aa3a8" stroke-width="4"/>
    ${gear(356, 275, 7)}${gear(356, 292, 8)}${gear(374, 275, 8)}${gear(374, 292, 7)}${gear(392, 275, 9.5)}${gear(392, 292, 5.6)}${gear(412, 275, 10.5)}${gear(412, 292, 5)}
    <path d="M404 260 C404 244 400 232 398 218" stroke="#59636a" stroke-width="3.4" fill="none"/><path d="M392 212 C392 204 404 204 404 212 L402 220 H394 Z" fill="#1d2022" stroke="${INK}"/><path d="M386 240 L422 240 L414 258 H392 Z" fill="#2a2f32" stroke="${INK}"/>
  </g>`
}

function exhaust(): string {
  return `<g class="zl">
    <path d="M300 300 C318 312 330 325 356 325 H792 M868 322 C880 322 884 325 894 325" fill="none" stroke="${INK}" stroke-width="10"/>
    <path class="zo-l" d="M300 300 C318 312 330 325 356 325 H792 M868 322 C880 322 884 325 894 325" fill="none" stroke="url(#g-pipe)" stroke-width="7.4"/>
    <path class="zo" d="M372 325 L386 313 H446 L460 325 L446 338 H386 Z" fill="url(#g-steel)" stroke="${INK}" stroke-width="1.5"/>
    <rect x="390" y="316" width="52" height="19" fill="#2a2f32"/>${range(10).map((i) => `<path d="M${392 + i * 5.4} 317 V334" stroke="${i % 2 ? '#8d7a5c' : '#59636a'}" stroke-width="2"/>`).join('')}
    <circle cx="366" cy="319" r="3" fill="#dfe3e4" stroke="${INK}"/><path d="M366 316 C366 308 372 306 380 306" fill="none" stroke="#59636a" stroke-width="1.4"/>
    <rect class="zo" x="792" y="309" width="78" height="27" rx="11" fill="url(#g-steel)" stroke="${INK}" stroke-width="1.5"/><path d="M806 310 V335 M856 310 V335" stroke="${INK}" stroke-opacity=".5"/>
    <path d="M888 319.6 h12 v11 h-12 Z" fill="url(#g-alu)" stroke="${INK}"/>
    <path data-flow="echappement" d="M300 300 C318 312 330 325 356 325 H894" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="7 15" opacity="0"/>
  </g>`
}

function hybrid(): string {
  return `<g class="zl">
    <path class="hv" d="M604 304 H560 C520 304 500 309 452 309 L344 309 C330 309 318 300 312 292" fill="none" stroke="${INK}" stroke-width="5"/><path class="hv" d="M604 304 H560 C520 304 500 309 452 309 L344 309 C330 309 318 300 312 292" fill="none" stroke="var(--enseigne)" stroke-width="3"/>
    <path data-flow="hybride" d="M604 304 H560 C520 304 500 309 452 309 L344 309 C330 309 318 300 312 292" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 12" opacity="0"/>
    <rect class="zo" x="602" y="274" width="78" height="38" rx="3" fill="#3b4346" stroke="${INK}" stroke-width="1.5"/>
    ${range(8).map((i) => `<rect x="${608 + i * 8.6}" y="280" width="6.6" height="24" rx="1" fill="url(#g-cell)" stroke="${INK}" stroke-width=".6"/>`).join('')}<path d="M611 280 h60" stroke="#dfe3e4" stroke-width="1.6"/>
    <g class="gpl"><path class="zo" d="M812 262 h58 a13 13 0 0 1 0 27 h-58 a13 13 0 0 1 0 -27 Z" fill="url(#g-tank)" stroke="${INK}" stroke-width="1.5"/><path d="M826 262 V289 M856 262 V289" stroke="${INK}" stroke-opacity=".45"/><rect x="836" y="256" width="10" height="7" fill="#b98a35" stroke="${INK}"/><text x="841" y="279.4" text-anchor="middle" class="mini-t">GPL</text></g>
  </g>`
}

function service(): string {
  return `<g class="zl">
    <path d="M98 232 C116 224 126 216 160 212 M98 302 C118 308 132 304 160 292" fill="none" stroke="#1d2022" stroke-width="8" stroke-linecap="round"/><path d="M98 232 C116 224 126 216 160 212 M98 302 C118 308 132 304 160 292" fill="none" stroke="#6b7479" stroke-width="1.4" transform="translate(0 -2)"/><path data-flow="entretien" d="M160 212 C126 216 116 224 98 232 M98 302 C118 308 132 304 160 292" fill="none" stroke="#8fd0bf" stroke-width="3" stroke-dasharray="5 7" opacity="0"/>
    <rect class="zo" x="78" y="224" width="17" height="86" rx="2" fill="url(#g-steel)" stroke="${INK}" stroke-width="1.5"/>${range(17).map((i) => `<path d="M80 ${229 + i * 4.8} h13" stroke="${INK}" stroke-opacity=".55" stroke-width="1"/>`).join('')}
    <rect x="98" y="238" width="5" height="58" rx="2" fill="#2a2f32"/><g transform="translate(103 267)"><g data-fan><ellipse cx="2" cy="-14" rx="3.6" ry="13" fill="#59636a" stroke="${INK}" stroke-width=".7"/><ellipse cx="2" cy="14" rx="3.6" ry="13" fill="#737d82" stroke="${INK}" stroke-width=".7"/></g><rect x="-1" y="-5" width="9" height="10" rx="2" fill="#14171a"/></g>
    <path class="zo" d="M104 208 L136 201 L137 217 L105 221 Z" fill="#2a2f32" stroke="${INK}" stroke-width="1.3"/>${range(7).map((i) => `<path d="M${108 + i * 4} ${209.4 - i * 0.9} v9" stroke="#e7e0cd" stroke-width="1.7"/>`).join('')}
    <rect class="zo" x="314" y="180" width="30" height="27" rx="2" fill="#2a2f32" stroke="${INK}" stroke-width="1.3"/><rect x="314" y="188" width="30" height="8" fill="#737d82"/><path d="M319 180 v-4 h5 v4 M334 180 v-4 h5 v4" fill="#b98a35" stroke="${INK}" stroke-width=".8"/>
  </g>`
}

const coil = (x: number, y: number, w: number, h: number, turns: number) =>
  range(turns)
    .map((i) => {
      const yy = y + (h / turns) * i
      const s = h / turns
      return `<path d="M${x - w / 2} ${n(yy + s * 0.62)} L${x + w / 2} ${n(yy + s * 0.2)}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M${x - w / 2} ${n(yy + s * 0.62)} L${x + w / 2} ${n(yy + s * 0.2)}" stroke="#c3cacd" stroke-width="3.8" stroke-linecap="round"/>`
    })
    .join('')

const ghostTyre = (x: number) =>
  `<g class="unsprung"><g transform="translate(${x} ${HUB.y})"><circle class="zo" r="58" fill="none" stroke="#1d2022" stroke-opacity=".5" stroke-width="15"/><circle r="66" fill="none" stroke="var(--tyre-edge)" stroke-width="1.2"/><circle r="50" fill="none" stroke="#8d969b" stroke-width="2"/><g data-rot><circle r="64.500" fill="none" stroke="#0b0d0e" stroke-width="2.800" stroke-dasharray="3.700 2.056"/></g></g></g>`

function suspension(): string {
  return `<g class="zl">
    ${ghostTyre(HUB.front)}${ghostTyre(HUB.rear)}
    <path d="M196 312 L250 314" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M196 312 L250 314" stroke="#737d82" stroke-width="4.4" stroke-linecap="round"/>
    <path d="M231 192 V286" stroke="#dfe3e4" stroke-width="3"/><rect class="zo" x="225.500" y="238" width="11" height="42" rx="2" fill="#2a2f32" stroke="${INK}" stroke-width="1.2"/>${coil(231, 194, 23, 44, 5)}
    <path d="M218 192 h26 l-5 -7 h-16 Z" fill="#59636a" stroke="${INK}"/>
    <path class="zo" d="M650 296 C688 288 716 292 752 297 L750 307 C716 302 690 304 652 306 Z" fill="url(#g-cast)" stroke="${INK}" stroke-width="1.4"/><circle cx="652" cy="301" r="6" fill="#2a2f32" stroke="${INK}"/>
    ${coil(716, 238, 25, 50, 5)}<path d="M701 236 h30" stroke="${INK}" stroke-width="4"/>
    <path d="M790 192 L774 250" stroke="#dfe3e4" stroke-width="3.4"/><path class="zo" d="M779 236 L763 290" stroke="${INK}" stroke-width="13"/><path d="M779 236 L763 290" stroke="#59636a" stroke-width="10"/><path d="M777 238 L762 288" stroke="#aab2b6" stroke-width="2"/>
  </g>`
}

function brakes(): string {
  return `<g class="zl">
    <path d="M330 226 C300 240 268 262 248 282 M330 230 C360 306 420 316 560 316 H640 C690 316 700 282 736 280" fill="none" stroke="#b5703a" stroke-width="1.8"/>
    <circle class="zo" cx="333" cy="222" r="11" fill="#33393d" stroke="${INK}" stroke-width="1.3"/><rect x="312" y="216" width="14" height="10" rx="2" fill="url(#g-steel)" stroke="${INK}"/><rect x="313" y="209" width="11" height="7" fill="#e7e0cd" stroke="${INK}" stroke-width=".8"/>
    <g class="unsprung"><g transform="translate(${HUB.front} ${HUB.y})"><g data-rot>${discFace(36)}</g><circle class="zo" r="36" fill="none"/>${caliper(1, 1.16)}</g>
    <g transform="translate(${HUB.rear} ${HUB.y})"><g data-rot>${discFace(33)}</g>${caliper(-1, 1.06)}</g></g>
  </g>`
}

/** Habitacle, plancher, tableau de bord: le décor de la coupe. */
function cabin(uid: string): string {
  const seat = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 C-4 -14 4 -20 20 -20 L62 -18 C72 -18 76 -10 74 0 L70 10 H6 Z" fill="#5a656a" stroke="${INK}" stroke-width="1.3"/><path d="M58 -14 C62 -50 72 -86 88 -112 C94 -120 106 -116 106 -106 C104 -70 96 -30 84 2 L66 4 Z" fill="#6f7a80" stroke="${INK}" stroke-width="1.3"/><path d="M66 -20 C72 -54 80 -82 92 -104" fill="none" stroke="#8d969b" stroke-width="1.2"/><path d="M94 -122 C92 -140 100 -148 110 -146 C118 -144 118 -130 112 -120 Z" fill="#5a656a" stroke="${INK}" stroke-width="1.3"/><path d="M99 -120 L98 -112 M107 -119 L104 -110" stroke="#c3cacd" stroke-width="2"/><path d="M2 12 H78" stroke="#737d82" stroke-width="3"/></g>`
  return `
  <path d="${WELLS}" fill="var(--cut)"/>
  <path d="${BODY}" fill="var(--cut)"/>
  <g clip-path="url(#body-${uid})"><path d="${BODY}" fill="none" stroke="url(#p-hatch)" stroke-width="15"/></g>
  <path d="${BODY}" fill="none" stroke="var(--cut-line)" stroke-width="2.2" stroke-linejoin="round"/>
  <g fill="none" stroke="var(--cut-line)" stroke-width="1.3" stroke-opacity=".75"><path d="${GLASS_WIND}"/><path d="${GLASS_FRONT}"/><path d="${GLASS_REAR}"/><path d="${GLASS_QUARTER}"/></g>
  <path d="M350 172 C348 210 346 250 352 284 C356 300 366 310 384 311 H672 C688 308 694 268 706 254 L884 250" fill="none" stroke="var(--cut-line)" stroke-width="5" stroke-opacity=".55"/>
  <path d="M352 170 L398 172 C410 176 412 190 404 198 L382 206 C372 214 366 226 354 230 Z" fill="#5a656a" stroke="${INK}" stroke-width="1.3"/><path d="M396 176 L406 184" stroke="#c3cacd" stroke-width="2"/>
  <path d="M388 204 L434 184" stroke="${INK}" stroke-width="6"/><path d="M388 204 L434 184" stroke="#737d82" stroke-width="3.4"/><path d="M424 162 L446 204" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M424 162 L446 204" stroke="#33393d" stroke-width="4.6" stroke-linecap="round"/>
  <path d="M366 236 L376 284 L388 288 M360 246 L366 288 L378 294" fill="none" stroke="#8d969b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <g clip-path="url(#body-${uid})" fill="none">
    <path d="M470 94 C530 76 650 72 740 84 C792 92 832 108 854 142" stroke="var(--cut-line)" stroke-opacity=".35" stroke-width="1.5"/>
    <path d="M470 236 C520 230 560 230 584 234 L584 300 H470 Z" fill="var(--cut-line)" fill-opacity=".05" stroke="var(--cut-line)" stroke-opacity=".25"/>
    <path d="M700 222 C720 214 736 212 748 222 M796 250 L806 232 L872 230 M300 168 C330 164 344 172 348 196" stroke="var(--cut-line)" stroke-opacity=".45" stroke-width="2"/>
    <path d="M352 190 C420 236 452 300 470 306 H596 M684 250 C740 236 800 232 868 200" stroke="#4d8f7e" stroke-width="1.6" stroke-dasharray="9 2"/>
    <path d="M806 294 h60 v10 h-60 Z" fill="#2a2f32" stroke="${INK}"/>
  </g>
  ${seat(452, 282, 1)}${seat(610, 266, 0.94)}
  <path d="M742 222 C770 216 830 214 878 218" fill="none" stroke="var(--cut-line)" stroke-opacity=".6" stroke-width="2.4"/>`
}

/* --------------------------------- Montage -------------------------------- */
export interface CarOptions {
  /** none: carrosserie seule. full: coupe seule. wipe: rideau. lens: loupe. */
  cut?: 'none' | 'full' | 'wipe' | 'lens'
  interactive?: boolean
  /** pièces de frein éclatées au-dessus du capot */
  exploded?: boolean
  /** pont élévateur */
  lift?: boolean
  label?: string
  /** haut du cadre (unités SVG), pour laisser la place aux pièces */
  top?: number
  paint?: PaintId
  cls?: string
}

export type PaintId = 'argent' | 'ardoise' | 'granit' | 'ille' | 'sable'
export const paints: Record<PaintId, [string, string, string]> = {
  argent: ['#f4f5f3', '#bfc5c7', '#737c81'],
  ardoise: ['#a3aeb7', '#515d68', '#232b32'],
  granit: ['#fdfdfb', '#e2e3df', '#a5a9a8'],
  ille: ['#8fb8ab', '#3f7768', '#1c4037'],
  sable: ['#efe5d2', '#c9b896', '#857653'],
}

let seq = 0
const zoneG = (id: ZoneId, inner: string) => `<g class="zone zone-${id}" data-zone="${id}">${inner}</g>`

function exploded(): string {
  return `<g class="exploded">
    <g class="leaders" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 6" stroke-opacity=".7"><path class="leader" d="M222 266 L84 82"/><path class="leader" d="M222 266 L238 74"/><path class="leader" d="M222 266 L376 76"/></g>
    <g class="ex-part ex-worn"><g>${glyph('pad', 'worn', 72, 26, 118)}${wearTag(26, 58)}${dimension(134, 19, 32, '2 mm')}<text x="72" y="-34" text-anchor="middle" class="callout">Plaquette usée</text></g></g>
    <g class="ex-part ex-disc"><g>${glyph('disc', 'new', 240, 8, 118)}<text x="240" y="-62" text-anchor="middle" class="callout">Disque</text></g></g>
    <g class="ex-part ex-new"><g>${glyph('pad', 'new', 384, 14, 118)}${dimension(446, 10, 42, '11 mm')}<text x="384" y="-46" text-anchor="middle" class="callout new">Plaquette neuve</text></g></g>
  </g>`
}

const liftBack = `<g class="lift-back"><rect x="470" y="58" width="34" height="302" fill="#3b4346" stroke="${INK}" stroke-width="1.5"/><path d="M478 58 V360 M496 58 V360" stroke="#59636a"/><rect x="452" y="348" width="70" height="12" fill="#2a2f32" stroke="${INK}"/><path d="M470 78 h34 M470 90 h34" stroke="var(--enseigne)" stroke-width="4"/></g>`
const liftArms = `<g class="lift-arms"><path d="M330 338 H648" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M330 338 H648" stroke="var(--enseigne)" stroke-width="8" stroke-linecap="round"/><rect x="322" y="329" width="22" height="8" rx="2" fill="#1d2022"/><rect x="634" y="329" width="22" height="8" rx="2" fill="#1d2022"/><rect x="462" y="326" width="50" height="26" rx="2" fill="#59636a" stroke="${INK}" stroke-width="1.5"/></g>`

export function carSVG(opts: CarOptions = {}): string {
  const { cut = 'none', interactive = false, exploded: ex = false, lift = false, label = 'Dessin d’une voiture compacte vue de côté', paint = 'argent', cls = '' } = opts
  const top = opts.top ?? (ex ? -96 : 40)
  const uid = `c${++seq}`
  const [p1, p2, p3] = paints[paint]
  const wheels = wheel(HUB.front, `${uid}f`, true) + wheel(HUB.rear, `${uid}r`, false)
  const mech =
    cabin(uid) +
    zoneG('hybride-gpl', hybrid()) +
    zoneG('echappement-fap', exhaust()) +
    zoneG('embrayage-boite', gearbox()) +
    zoneG('moteur-distribution', engine()) +
    zoneG('entretien', service()) +
    zoneG('pneus-suspension', suspension()) +
    zoneG('freinage', brakes())
  const clipSkin = cut === 'wipe' ? ` clip-path="url(#ks-${uid})"` : ''
  const clipCut = cut === 'wipe' || cut === 'lens' ? ` clip-path="url(#kc-${uid})"` : ''
  return `
<svg class="car-svg cut-${cut} ${cls}" viewBox="0 ${top} 960 ${392 - top}" role="img" aria-label="${label}" preserveAspectRatio="xMidYMax meet">
  <defs>
    <linearGradient id="paint-${uid}" gradientUnits="userSpaceOnUse" x1="0" y1="140" x2="0" y2="328">
      <stop offset="0" stop-color="${p1}"/><stop offset=".22" stop-color="${p2}"/><stop offset=".34" stop-color="${p2}"/><stop offset=".5" stop-color="${p1}"/><stop offset=".66" stop-color="${p2}"/><stop offset=".9" stop-color="${p3}"/><stop offset="1" stop-color="${p3}"/>
    </linearGradient>
    <clipPath id="body-${uid}"><path d="${BODY}"/></clipPath>
    <clipPath id="glass-${uid}"><path d="${GLASS_WIND} ${GLASS_FRONT} ${GLASS_REAR} ${GLASS_QUARTER}"/></clipPath>
    ${cut === 'wipe' ? `<clipPath id="ks-${uid}"><rect class="k-skin" x="-200" y="-300" width="1400" height="800"/></clipPath><clipPath id="kc-${uid}"><rect class="k-cut" x="-200" y="-300" width="0" height="800"/></clipPath>` : ''}
    ${cut === 'lens' ? `<clipPath id="kc-${uid}"><circle class="k-lens" cx="-400" cy="240" r="96"/></clipPath>` : ''}
  </defs>
  <path class="ground" d="M-1200 360.500 H2200"/>
  ${lift ? liftBack : ''}
  <g class="car-move">
    <ellipse class="car-shadow" cx="478" cy="361" rx="420" ry="9" fill="url(#g-shadow)"/>
    <g class="car-lift">
      ${cut === 'full' ? '' : `<path class="car-beam" d="M70 222 L-330 250 L-330 372 L70 240 Z" fill="url(#g-beam)" opacity="0"/><g class="car-skin"${clipSkin}><g class="car-sprung">${skin(uid)}</g>${wheels}</g>`}
      ${cut === 'none' ? '' : `<g class="car-cut"${clipCut}>${cut === 'lens' ? '<rect x="-200" y="-200" width="1400" height="700" fill="var(--lens)"/>' : ''}<g class="car-sprung">${mech}</g></g>`}
      ${cut === 'wipe' ? '<g class="cut-edge" opacity="0"><path d="M0 26 V372"/><path class="grip" d="M-9 190 L-17 199 L-9 208 M9 190 L17 199 L9 208"/><rect class="grab" x="-22" y="20" width="44" height="356"/></g>' : ''}
      ${cut === 'lens' ? '<circle class="lens-ring" cx="-400" cy="240" r="96"/>' : ''}
      ${ex ? exploded() : ''}
      ${lift ? liftArms : ''}
      ${interactive ? `<g class="hits">${zoneMeta.map((z) => `<rect class="hit" data-hit="${z.id}" x="${z.hit[0]}" y="${z.hit[1]}" width="${z.hit[2]}" height="${z.hit[3]}"/>`).join('')}</g>` : ''}
    </g>
  </g>
</svg>`
}

/* ------------------------------- Cinématique ------------------------------ */
export interface CarState {
  /** déplacement horizontal: les roues tournent en conséquence */
  x: number
  /** rotation de roue ajoutée (radians), voiture à l'arrêt ou sur le pont */
  spin: number
  /** tangage en degrés: positif = plongée au freinage */
  pitch: number
  heave: number
  lift: number
  /** position du rideau de coupe, 0 (fermé) à 1 (ouvert) */
  cut: number
  /** angle du vilebrequin (radians) */
  crank: number
}
export interface CarRig {
  s: CarState
  apply: () => void
  lens: (x: number, y: number, r?: number) => void
}

export function carRig(svg: SVGSVGElement): CarRig {
  const q = <T extends SVGElement>(sel: string) => Array.from(svg.querySelectorAll<T>(sel))
  const move = q('.car-move')[0]
  const lift = q('.car-lift')[0]
  const shadow = q('.car-shadow')[0]
  const sprung = q('.car-sprung')
  const rots = q('[data-rot]')
  const wheels = q('.whl-in')
  const kSkin = svg.querySelector('.k-skin')
  const kCut = svg.querySelector('.k-cut')
  const edgeEl = svg.querySelector('.cut-edge')
  const kLens = svg.querySelector('.k-lens')
  const ring = svg.querySelector('.lens-ring')
  const pistons = q('[data-piston]')
  const rods = q('[data-rod]')
  const webs = q('[data-web]')
  const burns = q('[data-burn]')
  const belts = q('[data-flow="moteur"]')
  const unsprung = q('.unsprung')
  const s: CarState = { x: 0, spin: 0, pitch: 0, heave: 0, lift: 0, cut: 0, crank: 0 }
  const last: Partial<CarState> = {}
  const apply = () => {
    if (s.x !== last.x) move.setAttribute('transform', `translate(${n(s.x)} 0)`)
    if (s.x !== last.x || s.spin !== last.spin) {
      const deg = n((((s.x / HUB.r + s.spin) * 180) / Math.PI) % 360)
      rots.forEach((r) => r.setAttribute('transform', `rotate(${deg})`))
    }
    // Sur le pont, les roues pendent: la suspension se détend.
    const droop = Math.min(9, s.lift * 0.3)
    if (s.pitch !== last.pitch || s.heave !== last.heave || s.lift !== last.lift) {
      sprung.forEach((g) => g.setAttribute('transform', `translate(0 ${n(s.heave)}) rotate(${n(-s.pitch)} 486 300)`))
      unsprung.forEach((g) => g.setAttribute('transform', `rotate(${n(s.pitch)} 486 300) translate(0 ${n(droop - s.heave)})`))
    }
    if (s.lift !== last.lift) {
      lift.setAttribute('transform', `translate(0 ${n(-s.lift)})`)
      wheels.forEach((w) => w.setAttribute('transform', `translate(0 ${n(droop)})`))
      shadow.setAttribute('opacity', String(n(1 - Math.min(0.65, s.lift / 110))))
    }
    if (s.cut !== last.cut && kCut && kSkin) {
      const edge = n(30 + s.cut * 890)
      kCut.setAttribute('width', String(Math.max(0, edge + 200)))
      kSkin.setAttribute('x', String(edge))
      edgeEl?.setAttribute('transform', `translate(${edge} 0)`)
      edgeEl?.setAttribute('opacity', s.cut > 0.004 && s.cut < 0.996 ? '1' : '0')
    }
    if (s.crank !== last.crank && pistons.length) {
      pistons.forEach((p, i) => {
        const k = i % 4
        const th = s.crank + PHASE[k]
        const y = pinY(th)
        p.setAttribute('transform', `translate(${CYL[k]} ${n(y)})`)
        rods[i]?.setAttribute('d', `M${CYL[k]} ${n(y)} L${CYL[k]} ${n(CRANK_Y - CRANK_R * Math.cos(th))}`)
        const c = Math.cos(th)
        const web = webs[i]
        web?.setAttribute('y', String(n(c > 0 ? CRANK_Y - 14 * c : CRANK_Y)))
        web?.setAttribute('height', String(n(Math.max(4, Math.abs(14 * c)))))
        // Ordre d'allumage 1-3-4-2: une combustion par cylindre tous les deux tours.
        const cyc = (((s.crank - [0, 3, 1, 2][k] * Math.PI) % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI)
        burns[i]?.setAttribute('opacity', String(n(cyc < Math.PI ? (1 - cyc / Math.PI) * 0.95 : 0)))
      })
      belts.forEach((b) => b.setAttribute('stroke-dashoffset', String(n(-s.crank * 6))))
    }
    Object.assign(last, s)
  }
  return {
    s,
    apply,
    lens(x, y, r = 96) {
      for (const el of [kLens, ring]) {
        el?.setAttribute('cx', String(n(x)))
        el?.setAttribute('cy', String(n(y)))
        el?.setAttribute('r', String(n(Math.max(0, r))))
      }
    },
  }
}

/** Coordonnées SVG d'un événement pointeur. */
export function svgPoint(svg: SVGSVGElement, clientX: number, clientY: number): { x: number; y: number } {
  const m = svg.getScreenCTM()
  if (!m) return { x: 0, y: 0 }
  const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse())
  return { x: p.x, y: p.y }
}
