// Interaction signature: « L'établi ». On touche une zone de la voiture, les pièces sortent sur l'établi,
// on bascule pièce usée / pièce neuve, et un panneau (vrai HTML) explique en trois blocs.
import { families, familyBySlug, type Family, type ZoneId } from '../data/families'
import { carRig, carSVG, svgPoint, zoneMeta } from '../core/art'
import { carDemo } from '../core/car-demo'
import { gsap } from '../core/motion'
import { reducedMotion, typo, u } from '../core/dom'
import { arrowLink, benchHTML, callButton, stateToggle } from './ui'

export function etabliHTML(): string {
  return `
<section class="etabli" id="etabli" aria-labelledby="etabli-h">
  <div class="wrap">
    <h2 id="etabli-h" data-split>L’établi: touchez une zone, la pièce sort.</h2>
    <p class="lead" data-reveal>Choisissez une partie de la voiture. Nous posons les pièces sur l’établi comme nous le faisons au garage: l’usée à côté de la neuve, avec ce qu’il faut savoir.</p>
    <div class="sheet car-sheet" data-reveal>${carSVG({ interactive: true, cut: 'wipe', label: 'Voiture compacte ouverte en vue de côté: sept zones à toucher (freins, moteur, embrayage, échappement, pneus, entretien, hybride et GPL)' })}
      <label class="cut-ctl"><span>Carrosserie</span><input type="range" min="0" max="100" value="0" aria-label="Ouvrir la carrosserie pour voir la mécanique" data-cut><span>Mécanique</span></label>
    </div>
    <div class="etabli-tabs" role="tablist" aria-label="Zones de la voiture" data-reveal>
      ${families
        .map(
          (f, i) =>
            `<button type="button" role="tab" class="tab" id="tab-${f.slug}" aria-controls="etabli-panel" aria-selected="${i === 1}" tabindex="${i === 1 ? 0 : -1}" data-slug="${f.slug}">${f.zoneLabel}</button>`,
        )
        .join('')}
    </div>
    <div class="etabli-panel" id="etabli-panel" role="tabpanel" aria-live="polite" tabindex="-1">
      <div class="bench-col">
        <div class="bench-top"><p class="mono bench-lbl">Sur l’établi</p>${stateToggle()}</div>
        <ul class="bench" data-bench></ul>
      </div>
      <div class="panel-copy" data-copy></div>
    </div>
  </div>
</section>`
}

function copyHTML(f: Family): string {
  return `
    <h3>${f.name}</h3>
    <div class="pc"><h4>À quoi ça sert</h4><p>${f.whatItDoes}</p></div>
    <div class="pc"><h4>Les signes qui doivent alerter</h4><ul class="ticks">${f.signs.slice(0, 4).map((s) => `<li>${s}</li>`).join('')}</ul></div>
    <div class="pc"><h4>Ce qu’on vérifie et ce qu’on vous montre</h4><ul class="ticks">${f.checks.slice(0, 3).map((s) => `<li>${s}</li>`).join('')}</ul><p class="shown"><strong>On vous montre:</strong> ${f.shown}</p></div>
    <div class="pc-actions">${callButton('Appeler pour un devis')}${arrowLink(u('/atelier/' + f.slug), 'Voir toutes les prestations')}</div>`
}

/** Bascule usée / neuve pour une liste `.bench` (réutilisée sur les pages famille). */
export function bindBench(scope: HTMLElement, getFamily: () => Family) {
  const bench = scope.querySelector<HTMLElement>('[data-bench]')!
  let state: 'worn' | 'new' = 'worn'
  const paint = (animate: boolean) => {
    const swap = () => {
      bench.innerHTML = benchHTML(getFamily(), state)
    }
    if (animate && !reducedMotion()) {
      // Flou seulement sur ordinateur: sur téléphone, un simple fondu (moins coûteux)
      const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
      const out = fine ? { opacity: 0, filter: 'blur(3px)' } : { opacity: 0 }
      const back = fine ? { opacity: 1, filter: 'blur(0px)' } : { opacity: 1 }
      gsap.to(bench, { ...out, duration: 0.12, ease: 'power1.in', onComplete: () => { swap(); gsap.to(bench, { ...back, duration: 0.22, ease: 'power2.out', clearProps: 'filter' }) } })
    } else swap()
  }
  scope.querySelectorAll<HTMLButtonElement>('.seg-b').forEach((b) =>
    b.addEventListener('click', () => {
      const next = b.dataset.state as 'worn' | 'new'
      if (next === state) return
      state = next
      scope.querySelectorAll('.seg-b').forEach((x) => {
        x.classList.toggle('is-on', x === b)
        x.setAttribute('aria-pressed', String(x === b))
      })
      paint(true)
    }),
  )
  const reset = () => {
    state = 'worn'
    scope.querySelectorAll('.seg-b').forEach((x) => {
      const on = (x as HTMLElement).dataset.state === 'worn'
      x.classList.toggle('is-on', on)
      x.setAttribute('aria-pressed', String(on))
    })
  }
  return { paint, reset }
}

export function initEtabli(root: HTMLElement): () => void {
  const sec = root.querySelector<HTMLElement>('#etabli')
  if (!sec) return () => {}
  const svg = sec.querySelector<SVGSVGElement>('.car-svg')!
  const tabs = Array.from(sec.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
  const bench = sec.querySelector<HTMLElement>('[data-bench]')!
  const copy = sec.querySelector<HTMLElement>('[data-copy]')!
  const panel = sec.querySelector<HTMLElement>('.etabli-panel')!
  let current = familyBySlug('freinage')!
  const b = bindBench(sec, () => current)

  const rig = carRig(svg)
  const demo = carDemo(svg, rig)
  const range = sec.querySelector<HTMLInputElement>('[data-cut]')!
  const setCut = (v: number) => {
    rig.s.cut = Math.min(1, Math.max(0, v))
    range.value = String(Math.round(rig.s.cut * 100))
    range.style.setProperty('--v', `${rig.s.cut * 100}%`)
    rig.apply()
  }
  let opening: gsap.core.Tween | null = null
  const openTo = (v: number, dur = 1.5) => {
    opening?.kill()
    if (reducedMotion()) return setCut(v)
    const o = { v: rig.s.cut }
    opening = gsap.to(o, { v, duration: dur, ease: 'power2.inOut', onUpdate: () => setCut(o.v) })
  }
  range.addEventListener('input', () => {
    opening?.kill()
    setCut(Number(range.value) / 100)
  })
  // On peut aussi tirer directement sur le bord de la coupe
  const grab = svg.querySelector<SVGRectElement>('.grab')!
  grab.addEventListener('pointerdown', (e) => {
    opening?.kill()
    grab.setPointerCapture(e.pointerId)
  })
  grab.addEventListener('pointermove', (e) => {
    if (grab.hasPointerCapture(e.pointerId)) setCut((svgPoint(svg, e.clientX, e.clientY).x - 30) / 890)
  })

  const leader = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  leader.setAttribute('class', 'active-leader')
  leader.setAttribute('fill', 'none')
  svg.appendChild(leader)

  const select = (slug: string, focus = false, user = true) => {
    const f = familyBySlug(slug)
    if (!f) return
    current = f
    tabs.forEach((t) => {
      const on = t.dataset.slug === slug
      t.setAttribute('aria-selected', String(on))
      t.tabIndex = on ? 0 : -1
      if (on && focus) t.focus()
    })
    panel.setAttribute('aria-labelledby', `tab-${slug}`)
    svg.querySelectorAll('.zone').forEach((z) => z.classList.toggle('is-active', (z as SVGElement).dataset.zone === f.zone))
    svg.classList.toggle('has-active', !!f.zone)
    const meta = zoneMeta.find((m) => m.id === f.zone)
    if (meta) {
      leader.setAttribute('d', `M${meta.ax} ${meta.ay} V392`)
      leader.setAttribute('pathLength', '1')
      leader.setAttribute('stroke-dasharray', '1')
      leader.style.opacity = '1'
      if (!reducedMotion()) gsap.fromTo(leader, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.45, ease: 'power2.out' })
    } else leader.style.opacity = '0'
    b.reset()
    b.paint(false)
    copy.innerHTML = typo(copyHTML(f))
    if (user) {
      if (rig.s.cut < 0.98) openTo(1, 0.9)
      demo.play(f.zone)
    }
    if (!reducedMotion()) {
      gsap.from(bench.children, { y: -40, opacity: 0, scale: 0.92, duration: 0.75, ease: 'expo.out', stagger: 0.08 })
      gsap.from(copy.children, { y: 12, opacity: 0, duration: 0.5, ease: 'power3.out', stagger: 0.05 })
    }
  }

  tabs.forEach((t) => t.addEventListener('click', () => select(t.dataset.slug!)))
  sec.querySelector('[role="tablist"]')!.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key
    const i = tabs.findIndex((t) => t.tabIndex === 0)
    let n = -1
    if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % tabs.length
    else if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length
    else if (k === 'Home') n = 0
    else if (k === 'End') n = tabs.length - 1
    if (n >= 0) {
      e.preventDefault()
      select(tabs[n].dataset.slug!, true)
    }
  })
  const mark = (id: string, on: boolean) => svg.querySelector(`.zone[data-zone="${id}"]`)?.classList.toggle('is-hover', on)
  svg.querySelectorAll<SVGRectElement>('.hit').forEach((h) => {
    const id = h.dataset.hit as ZoneId
    h.addEventListener('click', () => {
      const f = families.find((x) => x.zone === id)
      if (f) select(f.slug)
    })
    h.addEventListener('pointerenter', () => mark(id, true))
    h.addEventListener('pointerleave', () => mark(id, false))
  })
  select('freinage', false, false)

  // La carrosserie s'ouvre une fois, quand la voiture arrive à l'écran
  let io: IntersectionObserver | null = null
  if (reducedMotion()) setCut(1)
  else {
    setCut(0)
    io = new IntersectionObserver(
      (es) => {
        if (!es.some((e) => e.isIntersecting)) return
        io?.disconnect()
        openTo(1, 1.8)
        gsap.delayedCall(1.9, () => demo.play(current.zone))
      },
      { threshold: 0.55 },
    )
    io.observe(svg)
  }
  return () => {
    io?.disconnect()
    opening?.kill()
    demo.stop()
  }
}
