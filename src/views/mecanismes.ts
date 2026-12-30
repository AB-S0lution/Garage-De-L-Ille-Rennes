// Quatre mécanismes à manipuler. Chacun est une petite simulation: les curseurs changent l'usure ou l'effort,
// et le dessin réagit. Les chiffres affichés sont des ordres de grandeur, pas des valeurs constructeur.
import type { View } from '../core/router'
import { gsap } from '../core/motion'
import { reducedMotion, typo, u } from '../core/dom'
import { arrowLink, finalCta, pageHead } from './ui'

const TAU = Math.PI * 2
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const f1 = (v: number) => v.toFixed(1)

const range = (name: string, label: string, min: number, max: number, value: number, step = 1) =>
  `<label class="ctl"><span class="ctl-l">${label}</span><input type="range" data-in="${name}" min="${min}" max="${max}" step="${step}" value="${value}" style="--v:${((value - min) / (max - min)) * 100}%"><output class="mono" data-out="${name}"></output></label>`

/* ---------------------------------- Frein ---------------------------------- */
const brakeSVG = `<svg viewBox="0 0 640 400" role="img" aria-label="Frein à disque: la pédale pousse le liquide, les plaquettes serrent le disque">
  <path d="M14 352 H626" class="ln soft"/>
  <!-- pédale et maître-cylindre -->
  <g class="ln"><path d="M40 60 H96" stroke-width="6"/><path d="M46 60 v-14 M60 60 v-14 M74 60 v-14 M88 60 v-14" class="soft"/></g>
  <g data-k="pedal"><path d="M68 62 L76 214" class="arm"/><path d="M50 210 h50 v14 h-50 Z" class="rub"/><path d="M56 217 h38" class="rubl"/></g>
  <circle cx="68" cy="62" r="7" class="steel"/>
  <rect x="112" y="112" width="104" height="42" class="cutf"/><rect x="118" y="119" width="98" height="28" class="fluid"/>
  <g data-k="mc"><rect x="118" y="119" width="14" height="28" class="steel"/><path d="M132 133 H70" class="rod" transform="translate(-14 0)"/></g>
  <rect x="140" y="82" width="54" height="26" rx="2" class="cutf"/><rect x="144" y="92" width="46" height="13" class="fluid"/><path d="M158 108 v8 M176 108 v8" class="ln"/>
  <path d="M216 133 H256 V286 H300" class="pipe"/><path d="M216 133 H256 V286 H300" class="pipe-in" data-k="flow"/>
  <!-- étrier en coupe, disque vu par la tranche -->
  <g transform="translate(300 232)">
    <path d="M0 24 H34 V0 H122 V24 H150 V84 H128 V108 H110 V38 H60 V108 H0 Z" class="cast"/><path d="M0 24 H34 V0 H122 V24 H150 V84 H128 V108 H110 V38 H60 V108 H0 Z" class="hat"/>
    <rect x="6" y="46" width="44" height="46" class="fluid"/>
    <g data-k="piston"><rect x="24" y="47" width="30" height="44" class="steel"/></g>
    <g data-k="padL"><rect x="54" y="42" width="6" height="56" class="steel"/><rect x="60" y="44" width="14" height="52" class="lin" style="fill:url(#m-friction)" data-k="linL"/></g>
    <g data-k="padR"><rect x="106" y="42" width="6" height="56" class="steel"/><rect x="92" y="44" width="14" height="52" class="lin" style="fill:url(#m-friction)" data-k="linR"/></g>
    <g data-k="edge"><rect x="77" y="30" width="12" height="90" class="iron"/><path d="M80 34 v82 M86 34 v82" class="ln soft"/></g>
    <rect x="77" y="30" width="12" height="90" class="heat" data-k="heat2"/>
    <text x="60" y="-12" text-anchor="middle" class="t">Coupe de l’étrier</text>
  </g>
  <!-- disque de face -->
  <g transform="translate(528 170)">
    <circle cx="3" cy="4" r="96" class="iron"/><circle r="96" class="iron"/><circle r="95.500" fill="url(#m-turned)"/><circle r="96" class="heat" data-k="heat"/>
    <g data-k="rot"><circle r="58" class="ln soft"/>${Array.from({ length: 18 }, (_, i) => {
      const a = (i / 18) * TAU
      const r = i % 2 ? 70 : 84
      return `<circle cx="${f1(Math.cos(a) * r)}" cy="${f1(Math.sin(a) * r)}" r="3.200" class="hole"/>`
    }).join('')}<circle r="55" fill="url(#g-well)"/><circle r="50" class="steel"/><circle r="50" fill="url(#g-cast)"/><circle r="50" fill="url(#m-grain)"/><circle r="40" fill="url(#m-turned)" stroke="#15181a" stroke-opacity=".6"/><circle r="17" class="hole"/>${Array.from({ length: 5 }, (_, i) => {
      const a = (i / 5) * TAU
      return `<circle cx="${f1(Math.cos(a) * 33)}" cy="${f1(Math.sin(a) * 33)}" r="5.500" class="hole"/>`
    }).join('')}</g>
    <path d="M-104 -50 A116 116 0 0 1 -34 -110 L-20 -64 A66 66 0 0 0 -62 -26 Z" class="cast"/><path d="M-104 -50 A116 116 0 0 1 -34 -110 L-20 -64 A66 66 0 0 0 -62 -26 Z" fill="url(#g-cast)"/><path d="M-104 -50 A116 116 0 0 1 -34 -110 L-20 -64 A66 66 0 0 0 -62 -26 Z" fill="url(#m-grain)"/><path d="M-104 -50 A116 116 0 0 1 -34 -110 L-20 -64 A66 66 0 0 0 -62 -26 Z" fill="url(#g-plate)"/><path d="M-88 -60 L-46 -96" class="ln soft"/>
    <text y="122" text-anchor="middle" class="t">Disque vu de face</text>
  </g>
  <g data-k="tag" opacity="0" transform="translate(414 372)"><path d="M0 0 h168 v24 h-168 l-10 -12 Z" class="tagb"/><text x="80" y="16" text-anchor="middle" class="tagt">métal contre métal</text></g>
</svg>`

/* ---------------------------------- Moteur --------------------------------- */
const engineSVG = `<svg viewBox="0 -26 640 490" role="img" aria-label="Moteur quatre temps en coupe: piston, soupapes, arbre à cames et courroie de distribution">
  <defs><clipPath id="mk-bore"><rect x="352" y="128" width="116" height="200"/></clipPath></defs>
  <path d="M330 110 H490 V340 H468 V128 H352 V340 H330 Z" class="cast"/><path d="M330 110 H490 V340 H468 V128 H352 V340 H330 Z" class="hat"/>
  <path d="M338 340 C318 360 318 450 410 450 C502 450 502 360 482 340" class="cast ghost"/>
  <!-- conduits -->
  <path d="M288 92 H352 C372 92 376 104 376 128 H394 C396 92 380 70 352 70 H288 Z" class="duct in" data-k="inG"/>
  <path d="M532 92 H468 C448 92 444 104 444 128 H426 C424 92 440 70 468 70 H532 Z" class="duct ex" data-k="exG"/>
  <text x="284" y="62" class="t" text-anchor="start">air et essence</text><text x="536" y="62" class="t" text-anchor="end">gaz brûlés</text>
  <g clip-path="url(#mk-bore)"><rect x="352" y="128" width="116" height="200" class="gas" data-k="gas"/><path d="M410 130 C450 140 462 176 440 210 C424 190 420 214 408 224 C396 206 392 192 378 212 C356 176 372 140 410 130 Z" class="flame" data-k="flame" opacity="0"/></g>
  <path d="M405 84 h10 v36 h-10 Z" class="steel"/><path d="M407 120 h6 v10 h-6 Z" class="ln"/><path d="M404 84 v-18 h12 v18" class="ln"/><path d="M404 136 l5 -4 l2 5 l5 -5" class="spark" data-k="spark" opacity="0"/>
  <g data-k="vIn"><path d="M383.500 40 h3 V126 h-3 Z" class="steel"/><path d="M368 134 q16 -10 34 0 v3 h-34 Z" class="steel"/></g>
  <g data-k="vEx"><path d="M433.500 40 h3 V126 h-3 Z" class="steel"/><path d="M418 134 q16 -10 34 0 v3 h-34 Z" class="steel"/></g>
  ${[385, 435].map((x, i) => `<g transform="translate(${x} 22)"><g data-k="${i ? 'cEx' : 'cIn'}"><path d="M-12 0 A12 12 0 1 1 12 0 C12 8 5 24 0 24 C-5 24 -12 8 -12 0 Z" class="steel"/></g><circle r="4" class="hole"/></g>`).join('')}
  <!-- vilebrequin, bielle, piston -->
  <circle cx="410" cy="394" r="46" class="ln soft" stroke-dasharray="3 5"/>
  <g data-k="web"><path d="M396 394 L402 344 H418 L424 394 A24 24 0 1 1 396 394 Z" class="iron"/><circle cx="410" cy="350" r="9" class="steel"/></g>
  <circle cx="410" cy="394" r="13" class="steel"/>
  <path d="M0 0" class="rodb" data-k="rod"/>
  <g data-k="piston"><path d="M354 -30 H466 V26 H440 V8 H380 V26 H354 Z" class="alu"/><path d="M354 -21 H466 M354 -13 H466 M354 -5 H466" class="ln"/><circle cx="410" cy="0" r="8" class="steel"/></g>
  <!-- distribution, à gauche -->
  <path d="M170 22 H385 M170 394 H410" class="ln axis"/>
  <g data-k="beltOk"><path d="M134 22 A36 36 0 0 1 206 22 L188 394 A18 18 0 0 1 152 394 Z" class="belt"/><path d="M134 22 A36 36 0 0 1 206 22 L188 394 A18 18 0 0 1 152 394 Z" class="teeth" data-k="teeth"/></g>
  <g data-k="beltKo" opacity="0"><path d="M134 18 A36 36 0 0 1 206 26 C204 70 214 96 200 140 M152 398 A18 18 0 0 0 188 394 C190 360 176 330 192 300 C200 286 214 300 210 326" class="belt"/><path d="M200 140 l-7 8 m7 -8 l5 9 m-13 151 l-6 -8 m6 8 l8 -6" class="ln"/></g>
  <circle cx="230" cy="214" r="17" class="steel"/><circle cx="230" cy="214" r="5" class="hole"/>
  <g data-k="pCam"><circle cx="170" cy="22" r="32" class="iron"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${f1(170 + Math.cos((i / 5) * TAU) * 19)}" cy="${f1(22 + Math.sin((i / 5) * TAU) * 19)}" r="6" class="hole"/>`).join('')}<path d="M170 22 V-6" class="mark"/></g>
  <g data-k="pCrk"><circle cx="170" cy="394" r="15" class="iron"/><path d="M170 394 V381" class="mark"/></g>
  <text x="104" y="180" class="t" text-anchor="middle">courroie de</text><text x="104" y="196" class="t" text-anchor="middle">distribution</text>
  <g data-k="bang" opacity="0" transform="translate(385 146)"><path d="M-30 -6 L-14 -4 L-20 -20 L-5 -9 L2 -26 L7 -8 L22 -16 L13 -2 L30 4 L12 7 L18 22 L3 12 L-5 26 L-8 10 L-24 14 L-14 3 Z" class="bang"/></g>
</svg>`

/* --------------------------------- Embrayage ------------------------------- */
const clutchSVG = `<svg viewBox="0 0 640 380" role="img" aria-label="Embrayage en coupe: le disque pincé entre le volant moteur et le mécanisme">
  <text x="96" y="42" text-anchor="middle" class="t">côté moteur</text><text x="548" y="42" text-anchor="middle" class="t">vers les roues</text>
  <rect x="20" y="172" width="150" height="36" class="steel"/><path d="M20 190 H620" class="ln axis"/>
  <g data-k="mE">${[0, 1, 2, 3].map(() => '<path d="M20 0 H170" class="stripe"/>').join('')}</g>
  <rect x="170" y="52" width="38" height="276" class="iron"/><path d="M164 60 h8 v260 h-8 Z" class="ring"/>
  <g data-k="mF">${Array.from({ length: 12 }, () => '<path d="M171 0 H207" class="stripe"/>').join('')}</g>
  <path d="M208 62 H312 V96 H300 V74 H208 Z M208 318 H312 V284 H300 V306 H208 Z" class="cast"/>
  <!-- disque -->
  <g data-k="disc">
    <rect x="226" y="82" width="5" height="216" class="steel"/>
    <rect x="219" y="84" width="7" height="62" class="lin" data-k="l1"/><rect x="231" y="84" width="7" height="62" class="lin" data-k="l2"/>
    <rect x="219" y="234" width="7" height="62" class="lin" data-k="l3"/><rect x="231" y="234" width="7" height="62" class="lin" data-k="l4"/>
    <rect x="216" y="166" width="34" height="48" class="steel"/>
  </g>
  <rect x="250" y="177" width="370" height="26" class="steel"/>
  <g data-k="mG">${[0, 1, 2, 3].map(() => '<path d="M250 0 H620" class="stripe"/>').join('')}</g>
  <!-- plateau et diaphragme -->
  <g data-k="plate"><rect x="240" y="80" width="18" height="70" class="iron"/><rect x="240" y="230" width="18" height="70" class="iron"/></g>
  <path d="" class="dia" data-k="d1"/><path d="" class="dia" data-k="d2"/>
  <g data-k="bear"><rect x="352" y="156" width="20" height="68" class="steel"/><circle cx="362" cy="168" r="6" class="hole"/><circle cx="362" cy="212" r="6" class="hole"/></g><path d="M364 212 L404 334" class="arm" data-k="fork"/>
  <circle cx="404" cy="334" r="6" class="steel"/>
  <g data-k="smoke" opacity="0"><path d="M222 74 c-10 -12 8 -18 -2 -32 M236 72 c-10 -14 10 -20 0 -38 M228 312 c-8 10 8 16 0 28" class="smoke"/></g>
  <g transform="translate(446 246)"><text y="0" class="t">moteur</text><rect y="8" width="170" height="10" class="bar0"/><rect y="8" width="170" height="10" class="bar1" data-k="bE"/><text y="42" class="t">boîte</text><rect y="50" width="170" height="10" class="bar0"/><rect y="50" width="170" height="10" class="bar2" data-k="bG"/></g>
</svg>`

/* ------------------------------------ FAP ---------------------------------- */
const CH = 7
const fapSVG = `<svg viewBox="0 0 640 330" role="img" aria-label="Filtre à particules en coupe: la suie se dépose dans les canaux, puis brûle">
  <path d="M0 138 H78 L142 54 H492 L556 138 H640 V198 H556 L492 282 H142 L78 198 H0 Z" class="iron"/><path d="M0 146 H82 L146 62 H488 L552 146 H640 V190 H552 L488 274 H146 L82 190 H0 Z" class="inside"/>
  <g data-k="cer">${Array.from({ length: CH + 1 }, (_, i) => `<rect x="172" y="${66 + i * 28.6}" width="290" height="5" class="cer"/>`).join('')}
  ${Array.from({ length: CH }, (_, i) => `<rect x="${i % 2 ? 172 : 452}" y="${71 + i * 28.6}" width="10" height="23.600" class="plug"/>`).join('')}</g>
  <g>${Array.from({ length: CH }, (_, i) => (i % 2 ? '' : `<rect data-soot x="172" y="${71 + i * 28.6}" width="280" height="0" class="soot"/><rect data-soot2 data-base="${94.6 + i * 28.6}" x="172" y="${94.6 + i * 28.6}" width="280" height="0" class="soot"/>`)).join('')}</g>
  <rect x="172" y="66" width="290" height="205" class="glow" data-k="glow" opacity="0"/>
  <g data-k="parts"></g>
  <path d="M154 62 V20 H206 M480 62 V20 H428" class="ln"/><rect x="206" y="6" width="222" height="28" class="cutf"/><text x="317" y="25" text-anchor="middle" class="t" data-k="dp">pression mesurée</text>
  <text x="8" y="290" class="t">sortie du moteur</text><text x="634" y="290" text-anchor="end" class="t">pot d’échappement</text>
</svg>`

interface Mech {
  id: string
  title: string
  svg: string
  lead: string
  controls: string
  family: string
  familyName: string
}

const mechs: Mech[] = [
  {
    id: 'frein',
    title: 'Le frein',
    svg: brakeSVG,
    lead: 'La pédale pousse un liquide. Le liquide pousse un piston. Le piston serre deux plaquettes sur un disque, et la vitesse devient de la chaleur. Usez la garniture pour voir ce qui arrive au bout.',
    controls: range('pedal', 'Appuyer sur la pédale', 0, 100, 0) + range('pad', 'Garniture restante', 0, 12, 10, 0.5),
    family: 'freinage',
    familyName: 'Freinage',
  },
  {
    id: 'moteur',
    title: 'Le moteur et sa courroie',
    svg: engineSVG,
    lead: 'Le piston monte et descend, les soupapes s’ouvrent au bon moment. C’est la courroie de distribution qui les accorde. Cassez-la: vous comprendrez pourquoi on la change avant.',
    controls: range('rpm', 'Régime du moteur', 0, 100, 35) + `<div class="mech-btns"><button type="button" class="btn btn-ghost" data-act="cut">Casser la courroie</button></div>`,
    family: 'moteur-distribution',
    familyName: 'Moteur et distribution',
  },
  {
    id: 'embrayage',
    title: 'L’embrayage',
    svg: clutchSVG,
    lead: 'Pied levé, le disque est pincé: le moteur entraîne la boîte. Pied enfoncé, il se libère et vous changez de vitesse. Quand il est usé, il n’est plus assez serré, et il glisse.',
    controls: range('pedal', 'Enfoncer la pédale', 0, 100, 0) + range('wear', 'Usure du disque', 0, 100, 10),
    family: 'embrayage-boite',
    familyName: 'Embrayage et boîte',
  },
  {
    id: 'fap',
    title: 'Le filtre à particules',
    svg: fapSVG,
    lead: 'Il retient la suie du diesel. Il se nettoie seul en la brûlant, mais il lui faut de la chaleur, donc un vrai trajet sur route. En ville, il se remplit.',
    controls: `<div class="seg" role="group" aria-label="Type de trajet"><button type="button" class="seg-b is-on" data-mode="ville" aria-pressed="true">Petits trajets</button><button type="button" class="seg-b" data-mode="route" aria-pressed="false">Voie rapide</button></div>`,
    family: 'echappement-fap',
    familyName: 'Échappement et FAP',
  },
]

export function mecanismesView(): View {
  const html = `
${pageHead({ title: 'Comment ça marche, et comment ça casse', lead: 'Quatre mécanismes à manipuler. Bougez les curseurs, usez les pièces: c’est ce que nous vous expliquons au comptoir, la vraie pièce en main.', crumb: [['Mécanismes', '']] })}
<nav class="wrap mech-nav" aria-label="Mécanismes">${mechs.map((m) => `<a href="#${m.id}">${m.title}</a>`).join('')}</nav>
${mechs
  .map(
    (m) => `<section class="wrap mech" id="${m.id}" data-mech="${m.id}" aria-labelledby="mh-${m.id}">
  <div class="sheet mech-sheet">${m.svg}</div>
  <div class="mech-side">
    <h2 id="mh-${m.id}">${m.title}</h2>
    <p>${m.lead}</p>
    <div class="mech-ctl">${m.controls}</div>
    <p class="mech-say" aria-live="polite"></p>
    ${arrowLink(u('/atelier/' + m.family), 'Nos travaux: ' + m.familyName)}
  </div>
</section>`,
  )
  .join('')}
<p class="wrap fine mech-note">Dessins de principe, simplifiés. Les cotes varient d’une voiture à l’autre: la bonne valeur est celle du constructeur, et nous la mesurons devant vous.</p>
${finalCta('Envie de voir la vraie pièce ?', 'Venez avec votre bruit. Nous vous montrons ce qui l’a causé.')}`

  return {
    html,
    init(root) {
      const still = reducedMotion()
      const offs: Array<() => void> = []
      const sims: Record<string, (sec: HTMLElement) => (dt: number) => void> = { frein: brake, moteur: engine, embrayage: clutch, fap }

      root.querySelectorAll<HTMLElement>('[data-mech]').forEach((sec) => {
        const step = sims[sec.dataset.mech!](sec)
        let live = false
        const tick = (_t: number, ms: number) => {
          if (live) step(Math.min(0.05, ms / 1000))
        }
        step(0)
        // En mouvement réduit, le dessin ne bouge qu'au moment où l'on touche un réglage.
        const nudge = () => step(still ? 0.6 : 0)
        sec.addEventListener('input', nudge)
        sec.addEventListener('click', nudge)
        if (still) return
        gsap.ticker.add(tick)
        const io = new IntersectionObserver((es) => (live = es.some((e) => e.isIntersecting)), { rootMargin: '60px' })
        io.observe(sec.querySelector('.mech-sheet')!)
        offs.push(() => {
          gsap.ticker.remove(tick)
          io.disconnect()
        })
      })
      return () => offs.forEach((f) => f())
    },
  }
}

/* ------------------------------ Outils communs ----------------------------- */
const pick = (sec: HTMLElement) => (k: string) => sec.querySelector<SVGElement>(`[data-k="${k}"]`)!
function input(sec: HTMLElement, name: string, fmt: (v: number) => string): () => number {
  const el = sec.querySelector<HTMLInputElement>(`[data-in="${name}"]`)!
  const out = sec.querySelector<HTMLOutputElement>(`[data-out="${name}"]`)!
  const paint = () => {
    const v = Number(el.value)
    el.style.setProperty('--v', `${((v - Number(el.min)) / (Number(el.max) - Number(el.min))) * 100}%`)
    out.textContent = fmt(v)
    el.setAttribute('aria-valuetext', out.textContent)
  }
  el.addEventListener('input', paint)
  paint()
  return () => Number(el.value)
}
/** Phrase d'explication: réécrite seulement quand elle change, pour ne pas inonder les lecteurs d'écran. */
function teller(sec: HTMLElement) {
  const el = sec.querySelector<HTMLElement>('.mech-say')!
  let last = ''
  return (html: string, tone = '') => {
    if (html === last) return
    last = html
    el.innerHTML = typo(html)
    el.dataset.tone = tone
  }
}
const tr = (el: Element, t: string) => el.setAttribute('transform', t)
const set = (el: Element, a: string, v: number | string) => el.setAttribute(a, typeof v === 'number' ? v.toFixed(2) : v)

/* ------------------------------- Simulations ------------------------------- */
function brake(sec: HTMLElement) {
  const k = pick(sec)
  const pedal = input(sec, 'pedal', (v) => `${v} %`)
  const pad = input(sec, 'pad', (v) => `${v.toLocaleString('fr-FR')} mm`)
  const say = teller(sec)
  let p = 0
  let speed = 1
  let ang = 0
  let heat = 0
  let flow = 0
  return (dt: number) => {
    const target = pedal() / 100
    const prev = p
    p += (target - p) * (dt ? 1 - Math.exp(-dt * 14) : 1)
    const mm = pad()
    const lin = (mm / 12) * 16 // épaisseur dessinée
    const gap = 77 - 60 - lin
    const grip = clamp((p - 0.12) / 0.88)
    const bite = mm < 0.5 ? 0.35 : mm < 2 ? 0.7 : 1
    speed = clamp(speed + (grip > 0.02 ? -grip * bite * 0.75 : (1 - speed) * 0.7) * dt)
    ang += speed * 560 * dt
    heat = clamp(heat + (grip * speed * (mm < 0.5 ? 1.5 : 0.85) - heat * 0.28) * dt)
    flow -= (p - prev) * 90
    tr(k('pedal'), `rotate(${(-p * 13).toFixed(2)} 68 62)`)
    tr(k('mc'), `translate(${(p * 34).toFixed(2)} 0)`)
    const close = Math.max(0, gap) * clamp(p / 0.14)
    tr(k('piston'), `translate(${close.toFixed(2)} 0)`)
    tr(k('padL'), `translate(${close.toFixed(2)} 0)`)
    tr(k('padR'), `translate(${(-Math.max(0, 106 - lin - 89) * clamp(p / 0.14)).toFixed(2)} 0)`)
    set(k('linL'), 'width', lin)
    set(k('linR'), 'width', lin)
    set(k('linR'), 'x', 106 - lin)
    tr(k('rot'), `rotate(${(ang % 360).toFixed(1)})`)
    set(k('flow'), 'stroke-dashoffset', flow)
    set(k('heat'), 'opacity', heat * 0.8)
    set(k('heat2'), 'opacity', heat * 0.8)
    set(k('tag'), 'opacity', mm < 0.5 ? 1 : 0)
    if (mm < 0.5) say('<strong>Il n’y a plus de garniture.</strong> Le support en acier creuse le disque. Le bruit de métal, c’est ça. Il faut maintenant changer les plaquettes et les disques.', 'bad')
    else if (mm <= 3) say(`<strong>${mm.toLocaleString('fr-FR')} mm: c’est le moment.</strong> Le témoin commence à siffler. En changeant maintenant, on garde souvent les disques.`, 'warn')
    else if (p > 0.1) say('Les deux plaquettes serrent le disque. Il ralentit et il chauffe: toute l’énergie de la voiture passe par là.')
    else say('Pédale relâchée: les plaquettes frôlent le disque sans le serrer. Appuyez.')
  }
}

function engine(sec: HTMLElement) {
  const k = pick(sec)
  const rpm = input(sec, 'rpm', (v) => `${Math.round(v * 28 + (v ? 700 : 0)).toLocaleString('fr-FR')} tr/min`)
  const say = teller(sec)
  const btn = sec.querySelector<HTMLButtonElement>('[data-act="cut"]')!
  let c = 0.4 // angle du cycle, 0 à 4 pi
  let cam = 0.4
  let w = 0
  let broken = false
  let crashed = false
  let bent = 0
  btn.addEventListener('click', () => {
    broken = !broken
    crashed = false
    if (!broken) {
      bent = 0
      cam = c
      w = 0
    } else {
      // on casse la courroie au pire moment: soupape d'admission grande ouverte
      c = Math.PI * 0.55
      cam = c
      w = Math.max(w, 5)
    }
    btn.textContent = broken ? 'Remettre une courroie neuve' : 'Casser la courroie'
  })
  const mod = (x: number) => ((x % (4 * Math.PI)) + 4 * Math.PI) % (4 * Math.PI)
  return (dt: number) => {
    const want = rpm() === 0 || crashed ? 0 : 1.2 + rpm() * 0.14
    w += (want - w) * (crashed ? 1 : 1 - Math.exp(-dt * 3))
    if (broken && !crashed) w = Math.max(w, 4)
    c = mod(c + w * dt)
    if (!broken) cam = c
    const th = c
    const s = Math.sin(th) * 44
    const pin = 394 - (44 * Math.cos(th) + Math.sqrt(172 * 172 - s * s)) // axe du piston
    const crown = pin - 30
    const lift = (x: number) => (mod(x) < Math.PI ? Math.sin(mod(x)) * 26 : 0)
    const li = lift(cam)
    const le = lift(cam - 3 * Math.PI)
    // Le piston rattrape la soupape restée ouverte
    if (broken && !crashed && c > Math.PI && crown < 137 + li + 1.5) {
      crashed = true
      bent = 1
      w = 0
    }
    tr(k('piston'), `translate(0 ${pin.toFixed(2)})`)
    const px = 410 + s
    const py = 394 - 44 * Math.cos(th)
    k('rod').setAttribute('d', `M405 ${pin.toFixed(1)} L${(px - 8).toFixed(1)} ${py.toFixed(1)} A8 8 0 0 0 ${(px + 8).toFixed(1)} ${py.toFixed(1)} L415 ${pin.toFixed(1)} Z`)
    tr(k('web'), `rotate(${((th * 180) / Math.PI).toFixed(1)} 410 394)`)
    tr(k('vIn'), `translate(0 ${li.toFixed(2)})${bent ? ` rotate(-7 385 ${40})` : ''}`)
    tr(k('vEx'), `translate(0 ${le.toFixed(2)})`)
    const deg = (x: number) => ((x * 180) / Math.PI / 2).toFixed(1)
    tr(k('cIn'), `rotate(${deg(cam - Math.PI / 2)})`)
    tr(k('cEx'), `rotate(${deg(cam - 3.5 * Math.PI)})`)
    tr(k('pCam'), `rotate(${deg(cam)} 170 22)`)
    tr(k('pCrk'), `rotate(${((th * 180) / Math.PI).toFixed(1)} 170 394)`)
    set(k('teeth'), 'stroke-dashoffset', -c * 15)
    set(k('beltOk'), 'opacity', broken ? 0 : 1)
    set(k('beltKo'), 'opacity', broken ? 1 : 0)
    set(k('bang'), 'opacity', crashed ? 1 : 0)
    const phase = Math.floor(c / Math.PI)
    const q = (c % Math.PI) / Math.PI
    set(k('gas'), 'height', Math.max(0, crown - 128))
    k('gas').dataset.phase = String(phase)
    set(k('gas'), 'opacity', broken ? 0.12 : phase === 0 ? 0.18 + q * 0.2 : phase === 1 ? 0.38 + q * 0.45 : phase === 2 ? 0.75 - q * 0.4 : 0.4 * (1 - q) + 0.06)
    const fire = !broken && phase === 2 ? 1 - q : 0
    set(k('flame'), 'opacity', fire * 0.95)
    tr(k('flame'), `translate(0 ${(-128 * (0.15 + q * 0.85) + 128).toFixed(1)}) scale(1 ${(0.15 + q * 0.85).toFixed(3)})`)
    set(k('spark'), 'opacity', !broken && (c > 1.96 * Math.PI && c < 2.12 * Math.PI) ? 1 : 0)
    set(k('inG'), 'opacity', 0.35 + (li / 26) * 0.65)
    set(k('exG'), 'opacity', 0.35 + (le / 26) * 0.65)
    if (crashed) say('<strong>Le piston a tapé la soupape restée ouverte.</strong> La soupape est tordue et le moteur ne tourne plus. Une courroie changée à temps évite d’ouvrir le moteur.', 'bad')
    else if (broken) say('La courroie est cassée: les soupapes ne bougent plus, le piston, si.', 'warn')
    else if (rpm() === 0) say('Moteur arrêté. Montez le régime pour le faire tourner.')
    else if (rpm() > 32) say('Quatre temps par cylindre: admission, compression, combustion, échappement. L’arbre à cames tourne deux fois moins vite que le vilebrequin.')
    else say(['<strong>Admission:</strong> le piston descend, l’air et l’essence entrent.', '<strong>Compression:</strong> tout est fermé, le piston comprime le mélange.', '<strong>Combustion:</strong> l’étincelle allume, le piston est poussé. C’est le seul temps qui fait avancer la voiture.', '<strong>Échappement:</strong> le piston remonte et chasse les gaz brûlés.'][phase])
  }
}

function clutch(sec: HTMLElement) {
  const k = pick(sec)
  const pedal = input(sec, 'pedal', (v) => `${v} %`)
  const wear = input(sec, 'wear', (v) => `${v} %`)
  const say = teller(sec)
  let p = 0
  let we = 1
  let wg = 0.95
  let ae = 0
  let ag = 0
  let slip = 0
  const lines = (g: SVGElement, r: number, a: number) => {
    const n = g.children.length
    for (let i = 0; i < n; i++) {
      const t = a + (i / n) * TAU
      const l = g.children[i] as SVGElement
      l.setAttribute('transform', `translate(0 ${(190 + Math.sin(t) * r).toFixed(1)})`)
      l.setAttribute('opacity', Math.cos(t) > 0 ? '1' : '0')
    }
  }
  return (dt: number) => {
    p += (pedal() / 100 - p) * (dt ? 1 - Math.exp(-dt * 12) : 1)
    const wr = wear() / 100
    // Serrage disponible, comparé à ce que demande la route (0,5)
    const clamping = clamp((0.72 - p) / 0.5) * (1 - wr * 0.62)
    const hold = clamp(clamping / 0.52)
    const wantE = 1 + (1 - hold) * (p > 0.5 ? 0.05 : 0.5)
    const wantG = p > 0.68 ? 0 : hold >= 0.99 ? wantE * 0.95 : 0.95 * hold
    we += (wantE - we) * Math.min(1, dt * 3)
    wg += (wantG - wg) * Math.min(1, dt * (p > 0.68 ? 0.7 : 2.4))
    ae += we * 5.2 * dt
    ag += wg * 5.2 * dt
    slip += ((p < 0.6 && hold < 0.97 ? 1 - hold : 0) - slip) * (dt ? Math.min(1, dt * 4) : 1)
    lines(k('mE'), 15, ae)
    lines(k('mF'), 134, ae)
    lines(k('mG'), 10, ag)
    const lin = 7 * (1 - wr * 0.86)
    set(k('l1'), 'width', lin)
    set(k('l1'), 'x', 226 - lin)
    set(k('l3'), 'width', lin)
    set(k('l3'), 'x', 226 - lin)
    set(k('l2'), 'width', lin)
    set(k('l4'), 'width', lin)
    // pincé: la garniture touche le volant. Libéré: le disque flotte entre les deux.
    const free = clamp((p - 0.18) / 0.5)
    const dx = -(18 - lin) + free * 9
    tr(k('disc'), `translate(${dx.toFixed(2)} 0)`)
    const plate = 231 + dx + lin - 240 + free * 10
    tr(k('plate'), `translate(${plate.toFixed(2)} 0)`)
    const bx = -p * 42
    tr(k('bear'), `translate(${bx.toFixed(2)} 0)`)
    k('fork').setAttribute('d', `M${(364 + bx).toFixed(1)} 212 L404 334`)
    const px = 258 + plate
    k('d1').setAttribute('d', `M${px.toFixed(1)} 100 L302 92 L${(350 + bx).toFixed(1)} 164`)
    k('d2').setAttribute('d', `M${px.toFixed(1)} 280 L302 288 L${(350 + bx).toFixed(1)} 216`)
    set(k('bE'), 'width', clamp(we / 1.6) * 170)
    set(k('bG'), 'width', clamp(wg / 1.6) * 170)
    set(k('smoke'), 'opacity', clamp(slip * 1.6))
    if (p > 0.6) say('Pédale enfoncée: la butée pousse le diaphragme, le disque est libre. Le moteur tourne, la boîte ne reçoit plus rien. Vous pouvez changer de vitesse.')
    else if (wr > 0.42) say('<strong>Ça patine.</strong> Le moteur monte en régime, la voiture n’accélère pas, et ça sent le brûlé. Le disque n’a plus assez de matière pour être bien serré.', 'bad')
    else if (p > 0.2) say('Au point de patinage: le disque frotte. C’est normal au démarrage, mais garder le pied ici l’use très vite.', 'warn')
    else say('Pied levé: le disque est pincé. Le moteur et la boîte tournent ensemble.')
  }
}

function fap(sec: HTMLElement) {
  const k = pick(sec)
  const say = teller(sec)
  const soot = Array.from(sec.querySelectorAll<SVGElement>('[data-soot]'))
  const soot2 = Array.from(sec.querySelectorAll<SVGElement>('[data-soot2]'))
  const host = k('parts')
  const NS = 'http://www.w3.org/2000/svg'
  const N = 46
  const ps = Array.from({ length: N }, (_, i) => {
    const el = document.createElementNS(NS, 'circle')
    el.setAttribute('r', (1.6 + ((i * 7) % 5) * 0.5).toFixed(1))
    host.append(el)
    return { el, x: (i / N) * 640, lane: i % 4, j: ((i * 37) % 17) - 8, clean: false }
  })
  let mode = 'ville'
  let level = 0.34
  let hot = 0
  sec.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((b) =>
    b.addEventListener('click', () => {
      mode = b.dataset.mode!
      sec.querySelectorAll('[data-mode]').forEach((x) => {
        x.classList.toggle('is-on', x === b)
        x.setAttribute('aria-pressed', String(x === b))
      })
    }),
  )
  return (dt: number) => {
    const road = mode === 'route'
    hot += ((road ? 1 : 0) - hot) * Math.min(1, dt * 0.9)
    level = clamp(level + (road ? (hot > 0.55 ? -0.16 : 0.01) : 0.045) * dt, 0.05, 1)
    const h = level * 10.6
    soot.forEach((s) => set(s, 'height', h))
    soot2.forEach((s) => {
      set(s, 'height', h)
      set(s, 'y', Number(s.dataset.base) - h)
    })
    set(k('glow'), 'opacity', hot * (level > 0.06 ? 0.62 : 0.2))
    const speed = (road ? 190 : 80) * (1 - level * 0.55)
    ps.forEach((p, i) => {
      p.x += speed * dt * (0.8 + (i % 5) * 0.1)
      if (p.x > 646) {
        p.x = -6
        p.clean = false
      }
      const laneY = 82.5 + p.lane * 2 * 28.6
      const outY = laneY + (p.lane === 3 ? -28.6 : 28.6)
      const mid = 168 + p.j * 1.6
      const t = clamp((p.x - 70) / 100)
      const through = 200 + ((i * 53) % 230) // l'endroit où le gaz traverse la paroi
      if (p.x > through) p.clean = true
      const cross = clamp((p.x - through) / 26)
      const back = clamp((p.x - 464) / 96)
      let y = mid + (laneY + p.j * 0.3 - mid) * t
      y += (outY + p.j * 0.3 - y) * cross
      y += (mid - y) * back
      p.el.setAttribute('cx', p.x.toFixed(1))
      p.el.setAttribute('cy', y.toFixed(1))
      p.el.setAttribute('class', p.clean ? 'gasp' : 'sootp')
    })
    const pc = Math.round((level * 100) / 5) * 5
    k('dp').textContent = `rempli à ${pc} %`
    if (road && hot > 0.5 && level > 0.08) say('<strong>Régénération:</strong> les gaz dépassent 550 °C et la suie brûle. Il faut une vingtaine de minutes de route à allure régulière. Ne coupez pas le moteur au milieu.')
    else if (road && level <= 0.08) say('Filtre propre. Il reste une fine cendre qui, elle, ne brûle pas: c’est elle qui finit par l’user.')
    else if (road) say('Le filtre monte en température. Encore un peu.')
    else if (level > 0.9) say('<strong>Le filtre est bouché.</strong> La voiture se met en sécurité et perd sa puissance. À ce stade, une route ne suffit souvent plus: il faut le traiter au garage.', 'bad')
    else if (level > 0.62) say('Le voyant orange s’allume. Un trajet sur voie rapide peut encore suffire: essayez.', 'warn')
    else say('Moteur froid, trajets courts: la suie reste dans les canaux et le filtre se remplit.')
  }
}

