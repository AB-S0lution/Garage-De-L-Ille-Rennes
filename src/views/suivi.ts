// Suivi de réparation (démonstration): ce que verrait la personne dont la voiture est à l'atelier.
import type { View } from '../core/router'
import { dossiers, suiviSteps, type Dossier } from '../data/suivi'
import { familyByZone } from '../data/families'
import { carRig, carSVG } from '../core/art'
import { carDemo, type CarDemo } from '../core/car-demo'
import { gsap } from '../core/motion'
import { eur, reducedMotion, typo, u } from '../core/dom'
import { ico } from '../core/icons'
import { arrowLink, finalCta, pageHead } from './ui'

export function suiviView(): View {
  const html = `
${pageHead({ title: 'Où en est ma voiture ?', lead: 'Une idée de service pour le garage: suivre la réparation et donner son accord ligne par ligne, depuis chez soi. Les cinq dossiers sont inventés.', crumb: [['Suivi de réparation', '']] })}
<section class="wrap track" aria-label="Suivi de démonstration">
  <div class="track-tabs" role="tablist" aria-label="Dossiers de démonstration">${dossiers
    .map((d, i) => `<button type="button" role="tab" id="tab-${i}" class="tt" aria-selected="false" aria-controls="track-panel" tabindex="-1" data-i="${i}"><span class="mono">${d.ref}</span><strong>${d.car}</strong><span>${suiviSteps.find((s) => s.id === d.step)!.name}</span></button>`)
    .join('')}</div>
  <div class="track-body" id="track-panel" role="tabpanel" tabindex="-1"></div>
</section>
${finalCta('Votre voiture est chez nous ?', 'En attendant ce suivi en ligne, un simple appel suffit: nous vous disons où nous en sommes.')}`

  const body = (d: Dossier, picked: Set<string>) => {
    const cur = suiviSteps.findIndex((s) => s.id === d.step)
    const open = d.step === 'devis' || d.step === 'diagnostic'
    return `
  <div class="track-l">
    <div class="sheet track-car">${carSVG({ cut: 'wipe', lift: true, top: -40, paint: d.paint, label: `${d.car}, ${suiviSteps[cur].name.toLowerCase()}` })}</div>
    <ol class="track-steps" style="--p:${cur / (suiviSteps.length - 1)}">${suiviSteps.map((s, i) => `<li class="${i < cur ? 'is-done' : i === cur ? 'is-now' : ''}"${i === cur ? ' aria-current="step"' : ''}><span class="ts-d">${i < cur ? ico.check(14) : ''}</span>${s.name}</li>`).join('')}</ol>
    <h3>Le journal de l’atelier</h3>
    <ol class="track-log">${[...d.log].reverse().map((l) => `<li><span class="mono">${l.at}</span><p>${l.text}</p></li>`).join('')}</ol>
  </div>
  <div class="track-r">
    <h2>${d.car}</h2>
    <p class="track-why">« ${d.reason} »</p>
    <h3>${open ? 'Vous choisissez, ligne par ligne' : 'Ce que vous avez accepté'}</h3>
    <ul class="track-lines">${d.lines
      .map((l) => `<li><label><input type="checkbox" data-line="${l.id}"${picked.has(l.id) ? ' checked' : ''}${open ? '' : ' disabled'}><span class="ck-box" aria-hidden="true">${ico.check(16)}</span><span class="tl-t"><strong>${l.label}</strong><em>${l.detail}</em></span><span class="tl-l" data-l="${l.level}">${l.level}</span><span class="tl-p mono">${eur(l.price)}</span></label></li>`)
      .join('')}</ul>
    <p class="track-total"><span>Total de l’exemple</span><strong class="mono" aria-live="polite"></strong></p>
    <p class="fine">Prix inventés pour la démonstration, sans lien avec les tarifs du garage.</p>
    ${open ? '<button type="button" class="btn btn-primary track-ok">Donner mon accord</button><p class="track-done" role="status"></p>' : ''}
    ${arrowLink(u('/atelier/' + familyByZone(d.zone)!.slug), familyByZone(d.zone)!.name)}
  </div>`
  }

  return {
    html,
    init(root) {
      const panel = root.querySelector<HTMLElement>('.track-body')!
      const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('.tt'))
      const still = reducedMotion()
      let demo: CarDemo | null = null
      let tl: gsap.core.Timeline | null = null
      const total = { v: 0 }

      const show = (i: number, focus = false) => {
        const d = dossiers[i]
        demo?.stop()
        tl?.kill()
        tabs.forEach((t, k) => {
          t.setAttribute('aria-selected', String(k === i))
          t.tabIndex = k === i ? 0 : -1
        })
        if (focus) tabs[i].focus()
        const picked = new Set(d.lines.filter((l) => l.level !== 'peut attendre').map((l) => l.id))
        panel.setAttribute('aria-labelledby', `tab-${i}`)
        panel.innerHTML = typo(body(d, picked))
        const svg = panel.querySelector<SVGSVGElement>('.car-svg')!
        const rig = carRig(svg)
        demo = carDemo(svg, rig)
        const { s, apply } = rig
        svg.querySelectorAll<SVGElement>('.zone').forEach((z) => z.classList.toggle('is-active', z.dataset.zone === d.zone))
        // La position de la voiture raconte l'étape: au sol, levée, ouverte, prête à partir
        const up = d.step === 'recu' || d.step === 'essai' || d.step === 'pret' ? 0 : 58
        const cut = d.step === 'diagnostic' || d.step === 'devis' || d.step === 'travaux' ? 1 : 0
        const out = panel.querySelector<HTMLElement>('.track-total strong')!
        const sum = () => d.lines.reduce((a, l) => a + (picked.has(l.id) ? l.price : 0), 0)
        const count = () => gsap.to(total, { v: sum(), duration: still ? 0 : 0.5, ease: 'power3.out', overwrite: true, onUpdate: () => (out.textContent = eur(Math.round(total.v))), onComplete: () => (out.textContent = eur(sum())) })
        if (still) {
          Object.assign(s, { lift: up, cut })
          apply()
        } else {
          s.x = 1050
          apply()
          tl = gsap
            .timeline({ onUpdate: apply })
            .to(s, { x: 0, duration: 1.1, ease: 'power3.out' })
            .to(s, { pitch: 0.8, duration: 0.25, ease: 'sine.out' }, 0.7)
            .to(s, { pitch: 0, duration: 0.4, ease: 'sine.inOut' }, 0.95)
          if (up) tl.to(s, { lift: up, duration: 0.9, ease: 'power2.inOut' }, 1.05)
          if (cut) tl.to(s, { cut: 1, duration: 0.9, ease: 'power2.inOut' }, 1.6).call(() => demo?.play(d.zone), [], 2.6)
          if (d.step === 'essai') tl.to(s, { spin: -Math.PI * 14, heave: 1.5, duration: 4, ease: 'power1.inOut' }, 1.1)
          gsap.from(panel.querySelectorAll('.track-log li'), { opacity: 0, x: -10, duration: 0.4, ease: 'power3.out', stagger: 0.07, delay: 0.3 })
        }
        total.v = 0
        count()
        const done = panel.querySelector<HTMLElement>('.track-done')
        panel.querySelectorAll<HTMLInputElement>('[data-line]').forEach((c) =>
          c.addEventListener('change', () => {
            if (c.checked) picked.add(c.dataset.line!)
            else picked.delete(c.dataset.line!)
            if (done) done.textContent = ''
            count()
          }),
        )
        panel.querySelector('.track-ok')?.addEventListener('click', () => {
          const n = picked.size
          const no = d.lines.length - n
          done!.textContent = n ? `Accord noté pour ${n} ligne${n > 1 ? 's' : ''}.${no ? ` ${no} remise${no > 1 ? 's' : ''} à plus tard.` : ''} Ceci est une démonstration: rien n’a été envoyé.` : 'Aucune ligne choisie: nous refermons la voiture et vous la reprenez telle quelle. Ceci est une démonstration.'
        })
      }

      tabs.forEach((t, i) => {
        t.addEventListener('click', () => show(i))
        t.addEventListener('keydown', (e) => {
          const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
          if (!step) return
          e.preventDefault()
          show((i + step + tabs.length) % tabs.length, true)
        })
      })
      show(0)
      return () => {
        demo?.stop()
        tl?.kill()
        gsap.killTweensOf(total)
      }
    },
  }
}
