// Combiné d'instruments: mettre le contact, regarder les voyants s'allumer, toucher celui qui vous inquiète.
import { voyants } from '../data/voyants'
import { warnIcon } from '../core/warn-icons'
import { gsap } from '../core/motion'
import { reducedMotion, typo } from '../core/dom'
import { ico } from '../core/icons'

const pol = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [(cx + r * Math.cos(a)).toFixed(2), (cy + r * Math.sin(a)).toFixed(2)]
}
const A0 = -130
const A1 = 130

function gauge(id: string, cx: number, o: { max: number; step: number; minor: number; red?: number; unit: string }): string {
  const ang = (v: number) => A0 + (v / o.max) * (A1 - A0)
  let ticks = ''
  for (let v = 0; v <= o.max + 0.001; v += o.step / o.minor) {
    const major = Math.abs(v / o.step - Math.round(v / o.step)) < 0.001
    const [x1, y1] = pol(cx, 150, 116, ang(v))
    const [x2, y2] = pol(cx, 150, major ? 100 : 108, ang(v))
    const red = o.red !== undefined && v >= o.red - 0.001
    ticks += `<path d="M${x1} ${y1} L${x2} ${y2}" class="tk${major ? ' mj' : ''}${red ? ' rd' : ''}"/>`
    if (major) {
      const [tx, ty] = pol(cx, 150, 84, ang(v))
      ticks += `<text x="${tx}" y="${Number(ty) + 4.5}" text-anchor="middle" class="tn${red ? ' rd' : ''}">${Math.round(v)}</text>`
    }
  }
  return `<g class="gauge">
    <circle cx="${cx}" cy="150" r="127" class="g-rim"/><circle cx="${cx}" cy="150" r="121" class="g-face"/>
    ${ticks}
    <text x="${cx}" y="212" text-anchor="middle" class="tu">${o.unit}</text>
    <g data-needle="${id}" transform="rotate(${A0} ${cx} 150)"><path d="M${cx - 3} 168 L${cx - 1.2} 48 H${cx + 1.2} L${cx + 3} 168 Z" class="nd"/></g>
    <circle cx="${cx}" cy="150" r="13" class="g-hub"/><circle cx="${cx}" cy="150" r="4" class="g-pin"/>
  </g>`
}

const small = (id: string, y: number, a: string, b: string, path: string) => `<g class="gauge sm">
    <path d="M${360 - 40} ${y} A40 40 0 0 1 400 ${y}" class="arc"/>
    <text x="318" y="${y + 13}" text-anchor="middle" class="ts">${a}</text><text x="402" y="${y + 13}" text-anchor="middle" class="ts">${b}</text>
    <g data-needle="${id}" transform="rotate(-80 360 ${y})"><path d="M358.800 ${y + 3} L359.500 ${y - 34} H360.500 L361.200 ${y + 3} Z" class="nd"/></g>
    <circle cx="360" cy="${y}" r="5" class="g-hub"/><g transform="translate(351 ${y + 9}) scale(.56)" class="gi">${path}</g>
  </g>`

export function dashboardHTML(): string {
  return `
<div class="dash" data-on="false">
  <svg class="dash-svg" viewBox="0 0 720 292" role="img" aria-label="Compte-tours, compteur de vitesse, jauges de température et de carburant">
    ${gauge('rpm', 146, { max: 7, step: 1, minor: 4, red: 6, unit: 'x 1000 tr/min' })}
    ${gauge('kmh', 574, { max: 200, step: 20, minor: 2, unit: 'km/h' })}
    ${small('temp', 92, 'C', 'H', '<path d="M14 5.500a2 2 0 0 1 4 0V17a4 4 0 1 1-4 0Z" fill="none" stroke="currentColor" stroke-width="2.400"/>')}
    ${small('fuel', 192, '0', '1', '<path d="M6 27V6h12v21M4 27h16M18 15h3v7.500a2 2 0 0 0 4 0V11l-4-4" fill="none" stroke="currentColor" stroke-width="2.400"/>')}
    <text x="360" y="252" text-anchor="middle" class="lcd" data-lcd>Contact coupé</text>
  </svg>
  <div class="dash-lights" role="group" aria-label="Voyants, à toucher pour les comprendre">
    ${voyants.map((v) => `<button type="button" class="dl v-${v.color}" data-id="${v.id}" aria-pressed="false" aria-label="${v.name}" title="${v.name}">${warnIcon(v.id)}</button>`).join('')}
  </div>
</div>
<div class="dash-under">
  <button type="button" class="btn btn-ghost dash-key" aria-pressed="false">${ico.wrench(18)}<span>Mettre le contact</span></button>
  <div class="dash-info" aria-live="polite"><p>Mettez le contact, puis touchez un voyant pour savoir ce qu’il veut dire et ce qu’il faut faire.</p></div>
</div>`
}

const sev = { rouge: 'Arrêtez-vous dès que possible', orange: 'À faire contrôler', vert: 'Information', bleu: 'Information' } as const

export function initDashboard(root: HTMLElement): () => void {
  const dash = root.querySelector<HTMLElement>('.dash')!
  const key = root.querySelector<HTMLButtonElement>('.dash-key')!
  const info = root.querySelector<HTMLElement>('.dash-info')!
  const lcd = root.querySelector<SVGTextElement>('[data-lcd]')!
  const lights = Array.from(root.querySelectorAll<HTMLButtonElement>('.dl'))
  const nd = (id: string) => root.querySelector<SVGGElement>(`[data-needle="${id}"]`)!
  const piv: Record<string, [number, number]> = { rpm: [146, 150], kmh: [574, 150], temp: [360, 92], fuel: [360, 192] }
  const v = { rpm: A0, kmh: A0, temp: -80, fuel: -80 }
  const paint = () => (Object.keys(piv) as Array<keyof typeof v>).forEach((k) => nd(k).setAttribute('transform', `rotate(${v[k].toFixed(2)} ${piv[k][0]} ${piv[k][1]})`))
  const at = (n: number, max: number) => A0 + (n / max) * (A1 - A0)
  let tl: gsap.core.Timeline | null = null
  let on = false
  let selected = ''

  const light = (id: string, lit: boolean) => {
    const b = lights.find((x) => x.dataset.id === id)
    b?.classList.toggle('is-lit', lit)
  }
  const show = (id: string) => {
    const w = voyants.find((x) => x.id === id)
    if (!w) return
    selected = id
    lights.forEach((b) => {
      const me = b.dataset.id === id
      b.classList.toggle('is-lit', me)
      b.setAttribute('aria-pressed', String(me))
    })
    lcd.textContent = w.name.length > 24 ? w.name.split(' (')[0].slice(0, 24) : w.name
    info.innerHTML = typo(`<h3>${w.name}</h3><p class="dash-sev v-${w.color}">${sev[w.color]}</p><p>${w.meaning}</p><p><strong>À faire :</strong> ${w.action}</p>`)
    if (!reducedMotion()) gsap.from(info.children, { opacity: 0, y: 8, duration: 0.35, ease: 'power3.out', stagger: 0.04 })
  }

  const setOn = (next: boolean) => {
    on = next
    tl?.kill()
    dash.dataset.on = String(on)
    key.setAttribute('aria-pressed', String(on))
    key.querySelector('span')!.textContent = on ? 'Couper le contact' : 'Mettre le contact'
    if (!on) {
      selected = ''
      lights.forEach((b) => (b.classList.remove('is-lit'), b.setAttribute('aria-pressed', 'false')))
      lcd.textContent = 'Contact coupé'
      gsap.to(v, { rpm: A0, kmh: A0, temp: -80, fuel: -80, duration: reducedMotion() ? 0 : 0.7, ease: 'power2.out', onUpdate: paint, onComplete: paint })
      return
    }
    lcd.textContent = 'Contrôle des voyants'
    if (reducedMotion()) {
      Object.assign(v, { rpm: at(0.85, 7), temp: 0, fuel: 34 })
      paint()
      lcd.textContent = 'Moteur tournant'
      return
    }
    tl = gsap.timeline({ onUpdate: paint })
    // autotest: les aiguilles balaient le cadran, tous les voyants s'allument puis s'éteignent un à un
    tl.call(() => lights.forEach((b) => b.classList.add('is-lit')), [], 0.05)
      .to(v, { rpm: A1, kmh: A1, temp: 80, fuel: 80, duration: 0.75, ease: 'power2.inOut' }, 0.1)
      .to(v, { rpm: A0, kmh: A0, duration: 0.7, ease: 'power2.inOut' }, 0.9)
      .to(v, { temp: -52, fuel: 34, duration: 0.7, ease: 'power2.out' }, 0.9)
    lights.forEach((b, i) => tl!.call(() => light(b.dataset.id!, b.dataset.id === selected), [], 1.7 + ((i * 7) % lights.length) * 0.035))
    // le moteur démarre et se cale au ralenti
    tl.call(() => (lcd.textContent = 'Moteur tournant'), [], 2.6)
      .to(v, { rpm: at(1.7, 7), duration: 0.28, ease: 'power3.out' }, 2.6)
      .to(v, { rpm: at(0.86, 7), duration: 0.8, ease: 'power2.inOut' })
      .to(v, { temp: 0, duration: 5, ease: 'sine.inOut' }, 2.9)
      .to(v, { rpm: at(0.9, 7), duration: 0.16, repeat: 25, yoyo: true, ease: 'sine.inOut' }, 3.8)
    if (!selected)
      info.innerHTML = typo('<p><strong>Tous les voyants s’allument deux secondes: c’est normal.</strong> La voiture vérifie ses ampoules. Celui qui reste allumé ensuite demande un contrôle. Touchez-en un.</p>')
  }

  key.addEventListener('click', () => setOn(!on))
  lights.forEach((b) =>
    b.addEventListener('click', () => {
      if (!on) {
        on = true
        dash.dataset.on = 'true'
        key.setAttribute('aria-pressed', 'true')
        key.querySelector('span')!.textContent = 'Couper le contact'
        gsap.to(v, { rpm: at(0.86, 7), temp: 0, fuel: b.dataset.id === 'reserve-carburant' ? -72 : 34, duration: reducedMotion() ? 0 : 0.8, ease: 'power2.out', onUpdate: paint, onComplete: paint })
      } else if (tl) {
        tl.kill()
        tl = null
        gsap.to(v, { rpm: at(0.86, 7), kmh: A0, temp: b.dataset.id === 'temperature-moteur' ? 72 : 0, fuel: b.dataset.id === 'reserve-carburant' ? -72 : 34, duration: reducedMotion() ? 0 : 0.6, ease: 'power2.out', onUpdate: paint, onComplete: paint })
      } else gsap.to(v, { temp: b.dataset.id === 'temperature-moteur' ? 72 : 0, fuel: b.dataset.id === 'reserve-carburant' ? -72 : 34, duration: reducedMotion() ? 0 : 0.6, ease: 'power2.out', onUpdate: paint, onComplete: paint })
      show(b.dataset.id!)
    }),
  )
  return () => {
    tl?.kill()
    gsap.killTweensOf(v)
  }
}
