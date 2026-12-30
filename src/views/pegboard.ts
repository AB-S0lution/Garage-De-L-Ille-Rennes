// Le mur des pièces: les 22 pièces du catalogue pendues à leur crochet. On en touche une, elle se balance et se raconte.
import { parts } from '../data/parts'
import { familyBySlug } from '../data/families'
import { glyph, wearTag } from '../core/art'
import { gsap } from '../core/motion'
import { esc, reducedMotion, typo, u } from '../core/dom'
import { arrowLink } from './ui'

const hang = (i: number) => {
  const p = parts[i]
  return `<svg viewBox="0 0 120 140" aria-hidden="true"><path class="hook" d="M60 2 v12 a5 5 0 1 0 5 5"/><g class="sw"><path class="wire" d="M60 19 L60 40"/>${glyph(p.shape, 'worn', 60, 84, 92)}${i % 4 === 0 ? wearTag(34, 118) : ''}</g></svg>`
}

export function pegboardHTML(): string {
  return `<section class="wrap peg" aria-labelledby="peg-h">
  <div class="peg-head"><h2 id="peg-h" data-split>Le mur des pièces fatiguées</h2>
  <p class="lead">${parts.length} pièces usées typiques, dessinées pour cette démonstration. Décrochez-en une: elle vous dit comment elle s’est abîmée et ce que vous auriez entendu.</p></div>
  <div class="peg-wall">
    <ul class="peg-board">${parts.map((p, i) => `<li><button type="button" class="peg-b" data-i="${i}" aria-pressed="false" aria-label="${esc(p.name)}">${hang(i)}<span>${esc(p.name)}</span></button></li>`).join('')}</ul>
    <div class="peg-card" aria-live="polite"></div>
  </div>
</section>`
}

export function initPegboard(root: HTMLElement): () => void {
  const card = root.querySelector<HTMLElement>('.peg-card')!
  const btns = Array.from(root.querySelectorAll<HTMLButtonElement>('.peg-b'))
  const still = reducedMotion()
  const swing = (b: Element, amp: number) => {
    if (still) return
    const g = b.querySelector('.sw')
    gsap.killTweensOf(g)
    gsap.timeline().set(g, { svgOrigin: '60 19' }).to(g, { rotation: amp, duration: 0.16, ease: 'power2.out' }).to(g, { rotation: 0, duration: 2.2, ease: 'elastic.out(1.1, 0.22)' })
  }
  // Sur téléphone, la fiche s'ouvre juste sous la rangée touchée, pas au bout du mur
  const wall = root.querySelector<HTMLElement>('.peg-wall')!
  const slot = document.createElement('li')
  slot.className = 'peg-slot'
  const narrow = window.matchMedia('(max-width: 899px)')
  let current = 0
  const place = () => {
    const li = btns[current].parentElement!
    if (!narrow.matches) {
      wall.append(card)
      slot.remove()
      return
    }
    const before = li.getBoundingClientRect().top
    slot.remove()
    let last = li
    for (let n = li.nextElementSibling as HTMLElement | null; n && n.offsetTop === li.offsetTop; n = n.nextElementSibling as HTMLElement | null) last = n
    slot.append(card)
    last.after(slot)
    // La fiche précédente était peut-être au-dessus: la pièce touchée ne doit pas bouger sous le doigt
    const shift = li.getBoundingClientRect().top - before
    if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: 'instant' })
  }
  const show = (i: number) => {
    current = i
    const p = parts[i]
    const f = familyBySlug(p.family)!
    btns.forEach((b, k) => {
      b.classList.toggle('is-on', k === i)
      b.setAttribute('aria-pressed', String(k === i))
    })
    card.innerHTML = typo(`<div class="peg-pair"><svg viewBox="0 0 230 130" role="img" aria-label="${esc(p.name)}: à gauche usée, à droite neuve"><g class="pp-w">${glyph(p.shape, 'worn', 58, 60, 100)}${wearTag(32, 104)}</g><g class="pp-n">${glyph(p.shape, 'new', 172, 60, 100)}</g></svg></div>
    <h3>${p.name}</h3><p class="mono peg-n">${p.wornNote}</p>
    <dl><dt>Ce qui s’est passé</dt><dd>${p.failed}</dd><dt>Ce que vous entendez</dt><dd>${p.sign}</dd><dt>Ce que nous faisons</dt><dd>${p.done}</dd></dl>
    ${arrowLink(u('/atelier/' + f.slug), f.name)}`)
    if (!still) {
      gsap.from(card.querySelector('.pp-w'), { x: -22, opacity: 0, duration: 0.45, ease: 'power3.out' })
      gsap.from(card.querySelector('.pp-n'), { x: 22, opacity: 0, duration: 0.45, ease: 'power3.out', delay: 0.08 })
    }
  }
  btns.forEach((b, i) => {
    b.addEventListener('click', () => {
      show(i)
      swing(b, 9)
      place()
    })
    b.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') swing(b, Math.max(-9, Math.min(9, (e.movementX || 4) * 0.9)))
    })
  })
  show(0)
  place()
  narrow.addEventListener('change', place)
  return () => {
    narrow.removeEventListener('change', place)
    gsap.killTweensOf(root.querySelectorAll('.sw'))
  }
}
