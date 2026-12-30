// Accueil: les outils du site, chacun montré par un petit extrait qui bouge vraiment.
import { carRig, carSVG } from '../core/art'
import { waveSVG } from '../core/sound'
import { gsap } from '../core/motion'
import { reducedMotion, u } from '../core/dom'
import { ico } from '../core/icons'

const tools = [
  { href: '/diagnostic', cls: 't-ear', title: 'Reconnaître un bruit', text: 'Douze bruits de panne à écouter. Choisissez le plus ressemblant, la zone s’allume sur la voiture.' },
  { href: '/mecanismes', cls: 't-mech', title: 'Manipuler un mécanisme', text: 'Usez une plaquette, cassez une courroie, encrassez un filtre. Sans rien abîmer.' },
  { href: '/carnet', cls: 't-log', title: 'Prévoir l’entretien', text: 'Donnez le kilométrage, avancez sur la route: les échéances arrivent d’elles-mêmes.' },
  { href: '/suivi', cls: 't-track', title: 'Suivre la réparation', text: 'Une démonstration: l’étape en cours, le journal, et votre accord ligne par ligne.' },
]

const art: Record<string, () => string> = {
  't-ear': () => waveSVG('claquement', 60),
  't-mech': () =>
    `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M62 6 H138 V112 H126 V18 H74 V112 H62 Z" fill="url(#g-cast)" stroke="var(--part-edge)"/><g class="tm-p"><path d="M75 0 H125 V30 H75 Z" fill="url(#g-alu)" stroke="var(--part-edge)"/><path d="M75 7 H125 M75 13 H125" stroke="#23282a"/></g><path class="tm-r" stroke="var(--part-edge)" stroke-width="9" stroke-linecap="round"/><path class="tm-r2" stroke="#a3abaf" stroke-width="6" stroke-linecap="round"/><circle cx="100" cy="128" r="17" fill="none" stroke="currentColor" stroke-dasharray="3 4" opacity=".5"/><circle class="tm-c" r="6" fill="url(#g-steel-r)" stroke="var(--part-edge)"/></svg>`,
  't-log': () => `<div class="tl-road"><div class="tl-car">${carSVG({ paint: 'ille' })}</div><i class="road-dash"></i></div>`,
  't-track': () => carSVG({ cut: 'wipe', lift: true, top: -20, paint: 'ardoise' }),
}

export const outilsHTML = () => `
<section class="wrap tools" aria-labelledby="tools-h">
  <h2 id="tools-h" data-split>Comprendre avant d’appeler</h2>
  <div class="tools-grid">${tools
    .map((t) => `<a class="tool ${t.cls}" href="${u(t.href)}"><div class="tool-art" aria-hidden="true">${art[t.cls]()}</div><div class="tool-txt"><h3>${t.title}</h3><p>${t.text}</p></div><span class="tool-go" aria-hidden="true">${ico.arrow(22)}</span></a>`)
    .join('')}</div>
</section>`

export function initOutils(root: HTMLElement): () => void {
  const sec = root.querySelector<HTMLElement>('.tools')!
  const q = <T extends Element>(s: string) => sec.querySelector<T>(s)!
  const piston = q<SVGGElement>('.tm-p')
  const rods = [q<SVGPathElement>('.tm-r'), q<SVGPathElement>('.tm-r2')]
  const pin = q<SVGCircleElement>('.tm-c')
  const logRig = carRig(q<SVGSVGElement>('.t-log .car-svg'))
  const liftRig = carRig(q<SVGSVGElement>('.t-track .car-svg'))
  const wave = Array.from(sec.querySelectorAll<SVGRectElement>('.t-ear .wave rect'))
  const line = q<HTMLElement>('.road-dash')
  let t = 0.9
  const draw = () => {
    const a = t * 3.4
    const px = 100 + Math.sin(a) * 17
    const py = 128 - Math.cos(a) * 17
    const y = py - Math.sqrt(66 * 66 - (px - 100) ** 2)
    piston.setAttribute('transform', `translate(0 ${(y - 16).toFixed(1)})`)
    rods.forEach((r) => r.setAttribute('d', `M100 ${y.toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)}`))
    pin.setAttribute('cx', px.toFixed(1))
    pin.setAttribute('cy', py.toFixed(1))
    logRig.s.spin = -t * 5
    logRig.s.heave = Math.sin(t * 3) * 1.2
    logRig.apply()
    line.style.transform = `translateX(${-((t * 120) % 64)}px)`
    const k = (1 - Math.cos(t * 0.7)) / 2
    liftRig.s.lift = Math.min(1, k * 2) * 58
    liftRig.s.cut = Math.max(0, k * 2 - 1)
    liftRig.apply()
    const head = ((t / 3) % 1.25) * wave.length
    wave.forEach((r, i) => r.classList.toggle('is-past', i < head))
  }
  draw()
  if (reducedMotion()) {
    liftRig.s.lift = 58
    liftRig.s.cut = 1
    liftRig.apply()
    return () => undefined
  }
  let live = false
  const tick = (_t: number, ms: number) => {
    if (!live) return
    t += Math.min(0.05, ms / 1000)
    draw()
  }
  const io = new IntersectionObserver((e) => (live = e[0].isIntersecting), { rootMargin: '40px' })
  io.observe(sec)
  gsap.ticker.add(tick)
  return () => {
    io.disconnect()
    gsap.ticker.remove(tick)
  }
}
