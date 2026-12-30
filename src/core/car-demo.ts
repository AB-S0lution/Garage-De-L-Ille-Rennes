// Chaque système de la voiture montre comment il travaille, une fois, quand on le touche.
import type { ZoneId } from '../data/families'
import type { CarRig } from './car'
import { gsap } from './motion'
import { reducedMotion } from './dom'

export interface CarDemo {
  play: (zone: ZoneId | null) => void
  stop: () => void
}

export function carDemo(svg: SVGSVGElement, rig: CarRig): CarDemo {
  let tl: gsap.core.Timeline | null = null
  const { s, apply } = rig
  const $ = (sel: string) => svg.querySelectorAll<SVGElement>(sel)

  const stop = () => {
    tl?.kill()
    tl = null
    gsap.set($('[data-flow]:not([data-flow="moteur"])'), { opacity: 0 })
    gsap.set($('[data-clutch], [data-fan], .caliper'), { clearProps: 'transform' })
    s.pitch = 0
    s.heave = 0
    apply()
  }

  /** Le fluide ou le courant avance dans son circuit. */
  const flow = (name: string, step: number, dur = 3.2) => {
    const el = $(`[data-flow="${name}"]`)
    return gsap
      .timeline()
      .fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25 })
      .fromTo(el, { strokeDashoffset: 0 }, { strokeDashoffset: -step, duration: dur, ease: 'power1.inOut' }, 0)
      .to(el, { opacity: 0, duration: 0.4 }, dur - 0.4)
  }

  const play = (zone: ZoneId | null) => {
    stop()
    if (!zone || reducedMotion()) return
    const t = gsap.timeline({ onUpdate: apply })
    tl = t
    switch (zone) {
      case 'moteur-distribution':
        // quatre temps: les pistons montent et descendent, la courroie suit le vilebrequin
        t.to(s, { crank: `+=${Math.PI * 12}`, duration: 5.2, ease: 'sine.inOut' })
        break
      case 'freinage':
        // la roue tourne, l'étrier serre, la caisse plonge puis se stabilise
        t.to(s, { spin: `-=${Math.PI * 5}`, duration: 2.1, ease: 'power2.out' })
          .to(s, { pitch: 1.3, duration: 0.7, ease: 'power2.out' }, 0.7)
          .to(s, { pitch: -0.35, duration: 0.32, ease: 'sine.inOut' }, 2.05)
          .to(s, { pitch: 0, duration: 0.4, ease: 'sine.out' })
        break
      case 'embrayage-boite':
        // pédale enfoncée: le disque se sépare du volant moteur, puis revient en douceur
        t.to($('[data-clutch]'), { x: 6, duration: 0.35, ease: 'power3.out' })
          .to($('[data-clutch]'), { x: 0, duration: 0.9, ease: 'power2.inOut' }, 0.9)
          .to($('[data-clutch]'), { x: 6, duration: 0.35, ease: 'power3.out' }, 2.1)
          .to($('[data-clutch]'), { x: 0, duration: 0.9, ease: 'power2.inOut' }, 2.9)
        break
      case 'echappement-fap':
        t.to(s, { crank: `+=${Math.PI * 8}`, duration: 3.2, ease: 'none' }).add(flow('echappement', 264), 0)
        break
      case 'pneus-suspension':
        // un dos-d'âne: le ressort encaisse, l'amortisseur calme le rebond
        t.to(s, { heave: 10, duration: 0.22, ease: 'power2.out' })
          .to(s, { heave: -6, duration: 0.3, ease: 'sine.inOut' })
          .to(s, { heave: 3, duration: 0.3, ease: 'sine.inOut' })
          .to(s, { heave: -1, duration: 0.3, ease: 'sine.inOut' })
          .to(s, { heave: 0, duration: 0.3, ease: 'sine.out' })
        break
      case 'entretien':
        t.add(flow('entretien', 144), 0).to($('[data-fan]'), { scaleY: 0.25, duration: 0.09, repeat: 29, yoyo: true, ease: 'sine.inOut', transformOrigin: '50% 50%' }, 0)
        break
      case 'hybride-gpl':
        t.add(flow('hybride', 192), 0)
        break
    }
  }
  return { play, stop }
}
