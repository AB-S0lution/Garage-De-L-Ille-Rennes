// Héros: la voiture entre dans l'atelier, freine, et les pièces de frein sortent de la roue.
// Ensuite, le pointeur devient une loupe: sous la carrosserie, on voit la mécanique.
import { carRig, carSVG, svgPoint } from '../core/art'
import { gsap } from '../core/motion'
import { reducedMotion, u } from '../core/dom'
import { ico } from '../core/icons'
import { statusChip } from '../core/status'
import { SITE } from '../data/site'
import { callButton } from './ui'

export function heroHTML(): string {
  return `
<section class="hero" aria-labelledby="hero-h">
  <div class="wrap hero-top">
    <h1 id="hero-h" data-split data-split-now>On vous montre la pièce.</h1>
    <div class="hero-row">
      <p class="hero-sub">${SITE.tagline}. Garage indépendant toutes marques, à 220 m du métro B.</p>
      <div class="hero-cta">
        ${callButton()}
        <a class="btn btn-ghost" href="${u('/atelier')}">Voir l’atelier${ico.arrow(18)}</a>
      </div>
    </div>
  </div>
  <div class="hero-stage sheet">
    <div class="wrap hero-car">${carSVG({ exploded: true, cut: 'lens', label: 'Une voiture compacte. Au-dessus de la roue avant: une plaquette de frein usée à 2 mm, le disque, et une plaquette neuve de 11 mm' })}</div>
    <div class="wrap hero-tools">
      <p class="hero-hint">Sous la carrosserie, il y a ce que nous réparons.</p>
      <button type="button" class="btn btn-ghost btn-lens" aria-pressed="false">${ico.search(18)}<span>Regarder dessous</span></button>
      ${statusChip()}
    </div>
  </div>
</section>`
}

export function initHero(root: HTMLElement): () => void {
  const hero = root.querySelector<HTMLElement>('.hero')!
  const svg = hero.querySelector<SVGSVGElement>('.car-svg')!
  const btn = hero.querySelector<HTMLButtonElement>('.btn-lens')!
  const rig = carRig(svg)
  const { s, apply } = rig
  const still = reducedMotion()
  let ready = still
  // Téléphone: on cadre l'avant de la voiture, sinon les pièces et leurs cotes seraient illisibles
  const phone = window.matchMedia('(max-width: 599px)').matches
  const view = { x: -6 }
  const frame = () => phone && svg.setAttribute('viewBox', `${view.x} -100 512 492`)
  frame()

  if (!still) {
    const parts = Array.from(svg.querySelectorAll<SVGGElement>('.ex-part'))
    // Départ hors du cadre, quelle que soit la largeur de la scène
    s.x = Math.max(1050, svgPoint(svg, window.innerWidth, 0).x + 60)
    apply()
    const lamp = svg.querySelectorAll('.car-beam')
    const tl = gsap.timeline({ onUpdate: apply, delay: phone ? 0.15 : 0.35, onComplete: () => void (ready = true) })
    tl.set(lamp, { opacity: 0.55 })
      .to(s, { x: 0, duration: phone ? 1.5 : 2, ease: 'power3.out' })
      .to(s, { pitch: 1.5, duration: 0.8, ease: 'sine.inOut' }, phone ? 0.3 : 0.55)
      .to(s, { pitch: -0.5, duration: 0.34, ease: 'sine.inOut' }, phone ? 1.35 : 1.8)
      .to(s, { pitch: 0, duration: 0.42, ease: 'sine.out' })
      .to(lamp, { opacity: 0, duration: 0.4 }, '<')
      .addLabel('out', '-=0.35')
    // Chaque pièce quitte le moyeu et prend sa place, comme on la poserait sur l'établi
    parts.forEach((p, i) => {
      const b = p.getBBox()
      const dx = 222 - (b.x + b.width / 2)
      const dy = 294 - (b.y + b.height / 2)
      tl.fromTo(p, { x: dx, y: dy, scale: 0.35, opacity: 0, transformOrigin: '50% 50%' }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.95, ease: 'expo.out' }, `out+=${i * 0.13}`)
    })
    tl.fromTo(svg.querySelectorAll('.leader'), { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.13 }, 'out+=0.35')
  }

  /* Loupe */
  const lens = { x: -400, y: 230, r: 0 }
  const draw = () => rig.lens(lens.x, lens.y, lens.r)
  draw()
  const toX = gsap.quickTo(lens, 'x', { duration: 0.35, ease: 'power3.out', onUpdate: draw })
  const toY = gsap.quickTo(lens, 'y', { duration: 0.35, ease: 'power3.out', onUpdate: draw })
  const size = (r: number) => gsap.to(lens, { r, duration: 0.35, ease: 'power3.out', onUpdate: draw, overwrite: 'auto' })
  let sweep: gsap.core.Timeline | null = null
  let inside = false

  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const onMove = (e: PointerEvent) => {
    if (!ready || sweep) return
    const p = svgPoint(svg, e.clientX, e.clientY)
    const over = p.x > 10 && p.x < 940 && p.y > 50 && p.y < 392
    if (over && !inside) {
      inside = true
      gsap.set(lens, { x: p.x, y: p.y })
      size(104)
    } else if (!over && inside) {
      inside = false
      size(0)
    }
    if (over) {
      toX(p.x)
      toY(p.y)
    }
  }
  const onLeave = () => {
    if (!inside) return
    inside = false
    size(0)
  }
  if (fine && !still) {
    svg.addEventListener('pointermove', onMove)
    svg.addEventListener('pointerleave', onLeave)
  }

  // Au doigt ou au clavier: la loupe parcourt la voiture toute seule
  const end = () => {
    sweep?.kill()
    sweep = null
    btn.setAttribute('aria-pressed', 'false')
    btn.querySelector('span')!.textContent = 'Regarder dessous'
    if (still) {
      lens.r = 0
      draw()
    } else size(0)
    if (phone && view.x !== -6) gsap.to(view, { x: -6, duration: still ? 0 : 0.6, ease: 'power3.out', onUpdate: frame })
  }
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return end()
    btn.setAttribute('aria-pressed', 'true')
    btn.querySelector('span')!.textContent = 'Refermer'
    if (still) {
      Object.assign(lens, { x: 480, y: 220, r: 520 })
      draw()
      return
    }
    inside = false
    gsap.killTweensOf(lens)
    Object.assign(lens, { x: 130, y: 250, r: 0 })
    sweep = gsap
      .timeline({ onUpdate: draw, onComplete: end })
      .to(lens, { r: 125, duration: 0.4, ease: 'power3.out' })
      .to(lens, { x: 800, duration: 5.4, ease: 'sine.inOut' }, 0.2)
      .to(s, { crank: Math.PI * 14, duration: 5, ease: 'none', onUpdate: apply }, 0.2)
    if (phone) sweep.to(view, { x: 454, duration: 4.6, ease: 'sine.inOut', onUpdate: frame }, 0.9).to(view, { x: -6, duration: 1, ease: 'power3.inOut', onUpdate: frame })
  })

  return () => {
    sweep?.kill()
    gsap.killTweensOf([lens, s, view])
    svg.removeEventListener('pointermove', onMove)
    svg.removeEventListener('pointerleave', onLeave)
  }
}
