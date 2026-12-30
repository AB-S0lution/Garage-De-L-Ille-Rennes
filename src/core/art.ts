// Point d'entrée des dessins SVG originaux (aucun logo de marque). Les photos d'illustration sont dans data/photos.ts.
import type { Landmark } from '../data/misc'

export { glyph, wearTag, partSVG, artDefs, dimension } from './parts-art'
export { carSVG, carRig, svgPoint, zoneMeta, paints } from './car'

/* ------------------------------------------------------------------ */
/* Façade (dessin original, d'après l'allure publique du bâtiment)     */
/* ------------------------------------------------------------------ */
let shopSeq = 0
export function shopfrontSVG(): string {
  const id = `sf${++shopSeq}`
  const ribs = Array.from({ length: 48 }, (_, i) => `<path d="M${144 + i * 8} 88 V214"/>`).join('')
  const slats = Array.from({ length: 9 }, (_, i) => `<path d="M0 ${8 + i * 8.6} H132"/>`).join('')
  const pickets = Array.from({ length: 17 }, (_, i) => {
    const x = 4 + i * 8
    const h = [0, 1.4, 0.4, 2, 0.8][i % 5]
    return `<path d="M${x} 214 V${182 + h} l3 -4 l3 4 V214 Z"/>`
  }).join('')
  // Une petite voiture sur le pont, vue par la porte ouverte
  const car = `<g class="sf-car"><path d="M0 22 C0 16 4 13 10 12 C18 11 24 10 30 9 C36 3 44 0 54 0 C66 0 74 3 80 10 C86 11 90 14 90 20 V25 H0 Z" fill="var(--enseigne)"/><path d="M34 9 C39 4 44 3 51 3 V10 Z M54 3 C63 3 70 5 75 10 L54 10 Z" fill="#1b1f21"/><circle cx="18" cy="26" r="7.500" fill="#101211"/><circle cx="72" cy="26" r="7.500" fill="#101211"/><circle cx="18" cy="26" r="3.400" fill="#a9b0b4"/><circle cx="72" cy="26" r="3.400" fill="#a9b0b4"/></g>`
  return `<svg class="shopfront" viewBox="0 0 640 230" role="img" aria-label="Dessin de la façade: un atelier bas, bardage noir, bandeau d’enseigne, porte levée quand le garage est ouvert, écran rouille, clôture en bois">
  <defs>
    <linearGradient id="${id}-in" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe3b8"/><stop offset=".55" stop-color="#d9b98a"/><stop offset="1" stop-color="#6d5a41"/></linearGradient>
    <linearGradient id="${id}-co" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8622e"/><stop offset=".5" stop-color="#8d4420"/><stop offset="1" stop-color="#a9572a"/></linearGradient>
    <clipPath id="${id}-bay"><rect x="330" y="132" width="132" height="82"/></clipPath>
  </defs>
  <path d="M0 214 H640 V230 H0 Z" class="sf-ground"/>
  <path d="M330 214 H462 L486 230 H306 Z" class="sf-spill"/>
  <path d="M140 74 H536 V214 H140 Z" fill="#1d1f1e" class="sf-wall"/>
  <g class="sf-ribs">${ribs}</g>
  <path d="M136 74 H540 V84 H136 Z" fill="#2c302f"/><path d="M136 74 H540" stroke="#565d5c" stroke-width="1.500"/>
  <rect x="160" y="132" width="62" height="82" fill="#101211" stroke="#444a49"/><path d="M191 132 V214" stroke="#444a49"/><rect x="164" y="136" width="24" height="60" fill="url(#${id}-in)" class="sf-glass"/><rect x="194" y="136" width="24" height="60" fill="url(#${id}-in)" class="sf-glass"/><path d="M186 172 v8 M196 172 v8" stroke="#c9cdca" stroke-width="1.600"/>
  <rect x="240" y="138" width="66" height="34" fill="url(#${id}-in)" class="sf-glass" stroke="#444a49"/><path d="M273 138 V172" stroke="#444a49"/>
  <g clip-path="url(#${id}-bay)">
    <rect x="330" y="132" width="132" height="82" fill="url(#${id}-in)"/>
    <path d="M336 150 h22 M336 158 h22 M336 166 h22" stroke="#4c3f30" stroke-width="1.500"/><path d="M338 150 v-5 h5 v5 M348 150 v-7 h4 v7 M340 158 v-5 h8 v5 M339 166 v-6 h4 v6 M350 166 v-5 h6 v5" fill="#59482f"/>
    <path d="M394 132 V214 M400 132 V214" stroke="#2b3033" stroke-width="3"/><path d="M362 189 H434" stroke="#2b3033" stroke-width="4"/>
    <g transform="translate(352 155)">${car}</g>
    <path d="M330 206 H462 V214 H330 Z" fill="#40372b"/>
    <g class="sf-door"><rect x="330" y="132" width="132" height="82" fill="#3a3f3e"/><g transform="translate(330 132)" stroke="#232726" stroke-width="1.400">${slats}</g><path d="M388 206 h16" stroke="#e8792b" stroke-width="3"/></g>
  </g>
  <path d="M326 214 V128 H466 V214" fill="none" stroke="#565d5c" stroke-width="3"/>
  <rect x="140" y="92" width="272" height="32" class="sign"/>
  <path d="M152 100 l14 8 l-14 8 Z" class="sign-arrow"/>
  <text x="176" y="115" textLength="222" lengthAdjust="spacingAndGlyphs"><tspan class="sign-text-1">GARAGE</tspan><tspan class="sign-text-2" dx="10">DE L’ILLE</tspan></text>
  <g class="sf-lamp"><path d="M180 88 v-9 h10 M300 88 v-9 h10 M430 88 v-9 h10" fill="none" stroke="#8a9290" stroke-width="2"/></g>
  <path d="M540 110 H632 V214 H540 Z" fill="url(#${id}-co)"/><path d="M${Array.from({ length: 9 }, (_, i) => `${550 + i * 9.4} 112 V212`).join(' M')}" stroke="#5f2c13" stroke-opacity=".55" stroke-width="1.300"/><path d="M548 126 q9 12 3 30 M592 118 q8 20 0 44 M616 150 q6 18 -2 40" stroke="#d98a55" stroke-opacity=".5" stroke-width="3" fill="none"/>
  <g class="sf-fence">${pickets}<path d="M0 194 H140 V198 H0 Z M0 206 H140 V210 H0 Z"/></g>
  <g class="sf-bush"><circle cx="112" cy="204" r="11"/><circle cx="126" cy="206" r="9"/><circle cx="99" cy="207" r="8"/><circle cx="118" cy="197" r="7"/></g>
</svg>`
}

/* ------------------------------------------------------------------ */
/* Plan du quartier (schématique)                                      */
/* ------------------------------------------------------------------ */
export function quartierSVG(points: Landmark[]): string {
  const dots = points
    .filter((p) => p.id !== 'metro' && p.id !== 'ateliers')
    .map(
      (p) =>
        `<g class="lm"><circle cx="${p.x}" cy="${p.y}" r="1.6"/><text x="${p.x > 70 ? p.x - 3 : p.x + 3}" y="${p.y + 1}"${p.x > 70 ? ' text-anchor="end"' : ''} class="lm-t">${p.name.length > 22 ? p.name.slice(0, 20) + '...' : p.name}</text></g>`,
    )
    .join('')
  return `<svg class="quartier-svg" viewBox="0 0 100 100" role="img" aria-label="Plan schématique: le garage rue de Jinan et la station de métro Les Gayeulles à environ 220 mètres à pied">
  <g class="qb" aria-hidden="true">
    <path d="M44 72 L58 69 L57 80 L44 82 Z M61 68 L74 65 L70 82 L60 84 Z M3 52 L29 50 L31 62 L4 68 Z M5 30 L22 28 L24 44 L6 46 Z M42 34 L56 31 L58 44 L44 50 Z M46 12 L62 10 L60 24 L46 28 Z M4 8 L28 6 L30 22 L5 24 Z M76 74 L96 68 L97 88 L74 90 Z M12 76 L34 74 L34 88 L12 88 Z"/>
    <path class="qpark" d="M82 32 C90 26 98 22 100 22 V56 L70 60 C73 48 76 40 82 32 Z"/>
    <g class="qtree"><circle cx="86" cy="38" r="2.200"/><circle cx="92" cy="33" r="2.600"/><circle cx="95" cy="42" r="2"/><circle cx="88" cy="47" r="2.400"/><circle cx="81" cy="51" r="1.800"/><circle cx="96" cy="50" r="2.300"/></g>
    <path d="M47 74 l3 -.6 v3 l-3 .6 Z M52 73 l3 -.6 v4 l-3 .6 Z M8 55 l6 -.5 v4 l-6 .8 Z M18 54 l8 -.6 v5 l-8 1 Z M47 37 l6 -1.300 v5 l-5 1.500 Z M50 15 l7 -.6 l-.5 5 l-6 1.500 Z M9 12 l14 -1 v7 l-14 1 Z" class="qh"/>
  </g>
  <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
    <path d="M0 94 H100" stroke-width=".9" stroke-opacity=".5"/>
    <path d="M8 72 C30 66 52 70 100 58" stroke-width=".8" stroke-opacity=".5"/>
    <path d="M34 0 C36 30 44 52 40 62 S36 80 38 100" stroke-width=".8" stroke-opacity=".4"/>
    <path d="M60 100 C62 74 70 50 78 28 S96 10 100 6" stroke-width=".8" stroke-opacity=".4"/>
    <path id="walk-line" data-draw-walk d="M40 62 C48 60 56 56 62 50 S72 38 74 30" stroke="var(--enseigne)" stroke-width="1.6" stroke-dasharray="3 2"/>
  </g>
  <text x="2" y="92" class="rd">rue de Fougères</text>
  <text x="44" y="68" class="rd">rue de Jinan</text>
  ${dots}
  <g class="g-garage"><path d="M37.2 58.4 l6 3.6 l-6 3.6 Z" class="arrow"/><text x="30" y="72" class="lm-t strong">Garage de l’Ille</text></g>
  <g class="g-metro"><circle cx="74" cy="30" r="3.6" class="metro-c"/><text x="74" y="31.2" text-anchor="middle" class="metro-b">B</text><text x="79" y="25" class="lm-t strong">Les Gayeulles</text></g>
  <g class="walker" transform="translate(40 62)"><circle r="2.300" class="wk-o"/><circle r="1.300" class="wk-i"/></g>
</svg>`
}

export const logoArrow = `<svg class="arrow-mark" viewBox="0 0 12 14" aria-hidden="true" focusable="false"><path d="M0 0 12 7 0 14Z"/></svg>`
