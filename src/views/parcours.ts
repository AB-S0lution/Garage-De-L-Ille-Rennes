// Le parcours de la voiture, étape par étape, avec un vrai pont à deux colonnes.
import { carRig, carSVG, glyph, wearTag } from '../core/art'
import { gsap, DESKTOP_MOTION, TOUCH_MOTION } from '../core/motion'
import { ico } from '../core/icons'
import { process } from '../data/misc'

export function parcoursHTML(): string {
  return `
<section class="parcours" aria-labelledby="parcours-h">
  <div class="pin wrap">
    <div class="p-left">
      <h2 id="parcours-h" data-split>Le parcours de votre voiture</h2>
      <ol class="p-list">
        ${process.map((s, i) => `<li class="p-step"><span class="p-n mono">${i + 1}/${process.length}</span><h3>${s.title}</h3><p>${s.text}</p></li>`).join('')}
      </ol>
      <div class="p-bar" aria-hidden="true"><i></i></div>
    </div>
    <div class="p-right" aria-hidden="true">
      <div class="sheet p-sheet">
        ${carSVG({ exploded: true, cut: 'wipe', lift: true, top: -176, label: 'La voiture sur le pont' })}
        <div class="pc-ring">${ico.phone(28)}</div>
        <dl class="pc-devis"><div><dt>Plaquettes avant</dt><dd>à faire</dd></div><div><dt>Disques</dt><dd>encore bons</dd></div><div><dt>Liquide de frein</dt><dd>peut attendre</dd></div><p><b>Votre accord</b><i>${ico.check(18)}</i></p></dl>
        <div class="pc-bag"><svg viewBox="0 0 130 96">${glyph('pad', 'worn', 58, 46, 84)}${wearTag(50, 66, 'À vous')}</svg></div>
      </div>
    </div>
  </div>
</section>`
}

export function initParcours(root: HTMLElement, mm: gsap.MatchMedia) {
  const sec = root.querySelector<HTMLElement>('.parcours')
  if (!sec) return
  const svg = sec.querySelector<SVGSVGElement>('.car-svg')!
  const sheet = sec.querySelector<HTMLElement>('.p-sheet')!
  const steps = gsap.utils.toArray<HTMLElement>('.p-step', sec)
  const parts = gsap.utils.toArray<SVGGElement>('.ex-part', sec)
  const leaders = sec.querySelectorAll('.leaders')
  const rig = carRig(svg)
  const { s, apply } = rig
  const LIFT = 62

  mm.add(DESKTOP_MOTION, () => {
    sec.classList.add('is-pinned')
    Object.assign(s, { x: 1150, lift: 0, cut: 0, spin: 0, pitch: 0, heave: 0, crank: 0 })
    apply()
    gsap.set(steps, { opacity: 0, y: 30 })
    gsap.set(steps[0], { opacity: 1, y: 0 })
    gsap.set('.pc-devis, .pc-bag, .pc-ring', { opacity: 0 })
    gsap.set(leaders, { opacity: 0 })
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      onUpdate: apply,
      scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${window.innerHeight * 6}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
    })
    steps.forEach((st, i) => {
      if (i === 0) return
      tl.to(steps[i - 1], { opacity: 0, y: -30, duration: 0.3 }, i - 0.3).fromTo(st, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, immediateRender: false }, i - 0.05)
    })
    tl.fromTo('.p-bar i', { scaleX: 0.02 }, { scaleX: 1, duration: 6 }, 0)
    // 1. L'appel, puis la voiture arrive
    tl.fromTo('.pc-ring', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.12 }, 0.02)
      .to('.pc-ring', { rotation: 14, duration: 0.05, repeat: 5, yoyo: true }, 0.14)
      .to('.pc-ring', { opacity: 0, duration: 0.15 }, 0.5)
      .to(s, { x: 0, duration: 0.8, ease: 'power2.out' }, 0.2)
    // 2. Le pont monte, le diagnostic traverse la carrosserie
    tl.to(s, { lift: LIFT, duration: 0.5, ease: 'sine.inOut' }, 1)
      .to(s, { cut: 1, duration: 0.6 }, 1.42)
    // 3. Les pièces sortent
    parts.forEach((p, i) => {
      const b = p.getBBox()
      tl.fromTo(
        p,
        { x: 222 - (b.x + b.width / 2), y: 294 - (b.y + b.height / 2), scale: 0.35, opacity: 0, transformOrigin: '50% 50%' },
        { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.55, ease: 'power3.out' },
        2.05 + i * 0.1,
      )
    })
    tl.to(leaders, { opacity: 1, duration: 0.2 }, 2.4)
    // 4. Le devis, et votre accord
    tl.fromTo('.pc-devis', { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, 3.05)
      .fromTo('.pc-devis p i', { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.15, ease: 'power3.out' }, 3.6)
      .to('.pc-devis', { x: 60, opacity: 0, duration: 0.25 }, 3.98)
    // 5. La plaquette neuve et le disque repartent dans la roue, on la fait tourner
    tl.to(leaders, { opacity: 0, duration: 0.15 }, 4.05)
    ;[parts[1], parts[2]].forEach((p, i) => {
      const b = p.getBBox()
      tl.to(p, { x: 222 - (b.x + b.width / 2), y: 294 - (b.y + b.height / 2), scale: 0.35, opacity: 0, duration: 0.45, ease: 'power2.inOut' }, 4.1 + i * 0.12)
    })
    tl.to(s, { spin: -Math.PI * 7, duration: 0.7, ease: 'power1.inOut' }, 4.6).to(s, { crank: Math.PI * 10, duration: 0.9 }, 4.5)
    // 6. On referme, on redescend, la voiture repart. La vieille pièce reste pour vous.
    tl.to(parts[0], { opacity: 0, duration: 0.2 }, 5.1)
      .fromTo('.pc-bag', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 5.12)
      .to(s, { cut: 0, duration: 0.3 }, 5.05)
      .to(s, { lift: 0, duration: 0.35, ease: 'sine.inOut' }, 5.2)
      .to(s, { x: -1250, duration: 0.5, ease: 'power2.in' }, 5.58)
    return () => {
      sec.classList.remove('is-pinned')
      Object.assign(s, { x: 0, lift: 0, cut: 0, spin: 0 })
      apply()
    }
  })

  // Téléphones et tablettes: pas d'épinglage, le pont monte et la coupe s'ouvre au fil du défilement
  mm.add(TOUCH_MOTION, () => {
    steps.forEach((st) => gsap.from(st, { y: 22, opacity: 0, duration: 0.55, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: st, start: 'top 90%', once: true } }))
    if (sheet.offsetParent === null) return
    gsap
      .timeline({ onUpdate: apply, scrollTrigger: { trigger: sheet, start: 'top 85%', end: 'top 15%', scrub: 0.4 } })
      .fromTo(s, { lift: 0 }, { lift: LIFT, duration: 1, ease: 'sine.inOut' })
      .fromTo(s, { cut: 0 }, { cut: 1, duration: 1, ease: 'none' }, 0.8)
      .fromTo(parts, { y: 60, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.6 }, 1.4)
  })
}
