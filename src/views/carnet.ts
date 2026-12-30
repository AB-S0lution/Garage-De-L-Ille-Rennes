// Carnet d'entretien: la route avance, les échéances arrivent.
import type { View } from '../core/router'
import { maintenance, type CarEnergy, type MaintenanceOp } from '../data/maintenance'
import { carRig, carSVG } from '../core/art'
import { gsap } from '../core/motion'
import { esc, reducedMotion, typo, u } from '../core/dom'
import { addButton, bindDemand, demandBarHTML } from '../core/list'
import { arrowLink, finalCta, pageHead } from './ui'

const energies: Array<[CarEnergy, string]> = [
  ['essence', 'Essence'],
  ['diesel', 'Diesel'],
  ['hybride', 'Hybride'],
  ['gpl', 'GPL'],
]
const nf = (n: number) => Math.round(n).toLocaleString('fr-FR')
const AHEAD = 60000
const PX = 0.04 // pixels par kilomètre sur la route

interface Due {
  op: MaintenanceOp
  at: number
  byAge: boolean
}

export function carnetView(): View {
  const html = `
${pageHead({ title: 'Le carnet de votre voiture', lead: 'Donnez son kilométrage, faites avancer la route: les entretiens apparaissent au moment où ils tombent. Les intervalles sont des exemples courants, le carnet du constructeur fait foi.', crumb: [['Carnet d’entretien', '']] })}
<section class="wrap log" aria-label="Carnet d’entretien">
  <form class="log-form" novalidate>
    <fieldset class="field"><legend>Énergie</legend><div class="seg log-en">${energies.map(([v, l], i) => `<button type="button" class="seg-b${i === 0 ? ' is-on' : ''}" data-en="${v}" aria-pressed="${i === 0}">${l}</button>`).join('')}</div></fieldset>
    <div class="field"><label for="l-km">Kilométrage au compteur</label><input id="l-km" inputmode="numeric" value="87 400" autocomplete="off"></div>
    <div class="field"><label for="l-year">Première mise en circulation</label><input id="l-year" inputmode="numeric" maxlength="4" value="2016" autocomplete="off"></div>
    <div class="field"><label for="l-py">Kilomètres par an</label><input id="l-py" inputmode="numeric" value="12 000" autocomplete="off"></div>
    <div class="field"><label for="l-last">Dernière vidange à</label><input id="l-last" inputmode="numeric" value="76 000" autocomplete="off"></div>
    <p class="err" id="l-err" hidden></p>
  </form>
  <div class="log-road sheet">
    <div class="odo" role="img" aria-label="Compteur kilométrique"><span class="odo-w">${Array.from({ length: 6 }, () => `<span class="odo-d"><i>${'01234567890'.split('').join('<br>')}</i></span>`).join('')}</span><span class="odo-u mono">km</span><p class="odo-when mono" aria-live="off"></p></div>
    <div class="road" aria-hidden="true">
      <div class="road-far"></div>
      <div class="road-pins"></div>
      <div class="road-car">${carSVG({ paint: 'argent', cls: 'mini' })}</div>
      <div class="road-line"></div>
    </div>
    <label class="cut-ctl road-ctl"><span>Aujourd’hui</span><input type="range" id="l-go" min="0" max="${AHEAD}" step="250" value="0" aria-label="Avancer dans le temps"><span>+ ${nf(AHEAD)} km</span></label>
  </div>
  <div class="log-out">
    <div class="log-out-h"><h2 id="log-h">Ce qui arrive</h2><button type="button" class="btn btn-ghost" id="l-print">Imprimer</button></div>
    <p class="log-sum" aria-live="polite"></p>
    <ul class="log-list" aria-labelledby="log-h"></ul>
    <p class="fine">Hypothèse: le reste de l’entretien a été suivi jusqu’ici. Rien n’est enregistré ni envoyé.</p>
    ${arrowLink(u('/conseils'), 'Lire nos conseils d’entretien')}
  </div>
</section>
${demandBarHTML()}
${finalCta('Un doute sur une échéance ?', 'Appelez avec votre carnet sous les yeux. Nous vous disons ce qui presse et ce qui peut attendre.')}`

  return {
    html,
    init(root) {
      const q = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!
      const go = q<HTMLInputElement>('#l-go')
      const list = q('.log-list')
      const pins = q('.road-pins')
      const far = q('.road-far')
      const sum = q('.log-sum')
      const when = q('.odo-when')
      const err = q('#l-err')
      const drums = Array.from(root.querySelectorAll<HTMLElement>('.odo-d i'))
      const rig = carRig(q<SVGSVGElement>('.road-car .car-svg'))
      const num = (id: string) => Number(q<HTMLInputElement>(id).value.replace(/[^\d]/g, ''))
      const now = new Date()
      let en: CarEnergy = 'essence'
      let dues: Due[] = []
      let base = 87400
      let perYear = 12000
      const pos = { km: 0 }

      const compute = () => {
        const km = num('#l-km')
        const py = num('#l-py')
        const year = num('#l-year')
        const last = num('#l-last')
        const bad = !km || km > 900000 ? 'Indiquez un kilométrage entre 1 et 900 000.' : !py || py > 120000 ? 'Indiquez vos kilomètres par an, par exemple 12 000.' : year < 1970 || year > now.getFullYear() ? `Indiquez une année entre 1970 et ${now.getFullYear()}.` : last > km ? 'La dernière vidange ne peut pas dépasser le compteur.' : ''
        err.hidden = !bad
        err.textContent = bad
        if (bad) return false
        base = km
        perYear = py
        const age = now.getFullYear() + now.getMonth() / 12 - year
        dues = maintenance
          .filter((o) => o.energies.includes(en))
          .map((op) => {
            const kmDue = op.id === 'vidange' ? last + op.km : (Math.floor(km / op.km) + 1) * op.km
            // Échéance en âge, ramenée en kilomètres selon le rythme de la personne
            let ageDue = Infinity
            if (op.years) ageDue = op.id === 'vidange' ? last + op.years * py : km + (op.years - (age % op.years)) * py
            return { op, at: Math.round(Math.min(kmDue, ageDue) / 100) * 100, byAge: ageDue < kmDue }
          })
          .sort((a, b) => a.at - b.at)
        return true
      }

      const date = (at: number) => {
        const d = new Date(now.getTime() + ((at - base) / perYear) * 365.25 * 864e5)
        return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })
      }

      const draw = () => {
        // Chaque panneau prend la première hauteur libre, pour ne jamais en cacher un autre
        const ends = [0, 0, 0, 0]
        pins.innerHTML = dues
          .filter((d) => d.at < base + AHEAD + 8000)
          .map((d) => {
            const x = d.at * PX
            const free = ends.findIndex((e) => e < x)
            const lane = free < 0 ? ends.indexOf(Math.min(...ends)) : free
            ends[lane] = x + d.op.name.split(' et ')[0].length * 7.4 + 26
            return { d, lane }
          })
          .map(({ d, lane }) => `<span class="km-pin" data-at="${d.at}" style="--lane:${lane}"><b>${esc(d.op.name.split(' et ')[0])}</b><i class="mono">${nf(d.at)}</i></span>`)
          .join('')
        list.innerHTML = typo(
          dues
            .map((d) => `<li data-at="${d.at}"><div class="lg-k mono"><strong>${nf(d.at)} km</strong><span>${d.at <= base ? 'maintenant' : 'vers ' + date(d.at)}</span></div><div><h3>${d.op.name}</h3><p>${d.op.why}</p><p class="lg-r fine">Tous les ${nf(d.op.km)} km${d.op.years ? ` ou ${d.op.years} an${d.op.years > 1 ? 's' : ''}` : ''}${d.byAge ? '. Ici, c’est le temps qui compte.' : ''}</p></div><div class="lg-a"><span class="lg-s"></span>${addButton(d.op.service)}</div></li>`)
            .join(''),
        )
        move()
      }

      let lastState = ''
      const move = () => {
        const here = base + pos.km
        // Tambours du compteur: chaque chiffre entraîne le suivant sur la fin de sa course
        drums.forEach((d, i) => {
          const unit = Math.pow(10, drums.length - 1 - i)
          const raw = here / unit
          const frac = Math.max(0, (here % unit) - (unit - 1))
          d.style.transform = `translateY(${-((Math.floor(raw) % 10) + frac) * (100 / 11)}%)`
        })
        when.textContent = pos.km < 250 ? 'aujourd’hui' : date(here)
        far.style.backgroundPositionX = `${-pos.km * PX * 0.45}px`
        q('.road-line').style.backgroundPositionX = `${-pos.km * PX}px`
        pins.querySelectorAll<HTMLElement>('.km-pin').forEach((p) => {
          const at = Number(p.dataset.at)
          p.style.transform = `translateX(${((at - here) * PX).toFixed(1)}px)`
          p.classList.toggle('is-due', at <= here)
          p.classList.toggle('is-past', (at - here) * PX < -190)
        })
        rig.s.spin = (-pos.km * PX) / 30
        rig.apply()
        let due = 0
        list.querySelectorAll<HTMLElement>('li').forEach((li) => {
          const left = Number(li.dataset.at) - here
          const st = left <= 0 ? 'due' : left < 3000 ? 'soon' : 'later'
          if (st === 'due') due++
          if (li.dataset.st !== st) {
            li.dataset.st = st
            li.querySelector('.lg-s')!.textContent = st === 'due' ? 'À faire' : st === 'soon' ? 'Bientôt' : 'Plus tard'
          }
        })
        const txt = due ? `${due} entretien${due > 1 ? 's' : ''} à faire à ce kilométrage.` : 'Rien à faire pour l’instant. La prochaine échéance est en tête de liste.'
        if (txt !== lastState) sum.textContent = lastState = txt
      }

      const run = () => {
        const target = Number(go.value)
        go.style.setProperty('--v', `${(target / AHEAD) * 100}%`)
        go.setAttribute('aria-valuetext', `dans ${nf(target)} km`)
        gsap.to(pos, { km: target, duration: reducedMotion() ? 0 : 0.7, ease: 'power3.out', overwrite: true, onUpdate: move, onComplete: move })
      }
      go.addEventListener('input', run)
      root.querySelectorAll<HTMLInputElement>('.log-form input').forEach((i) => {
        i.addEventListener('input', () => compute() && draw())
        i.addEventListener('blur', () => {
          if (i.id !== 'l-year' && num('#' + i.id)) i.value = nf(num('#' + i.id))
        })
      })
      q('.log-en').addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('[data-en]')
        if (!b) return
        en = b.dataset.en as CarEnergy
        root.querySelectorAll('[data-en]').forEach((x) => {
          x.classList.toggle('is-on', x === b)
          x.setAttribute('aria-pressed', String(x === b))
        })
        if (compute()) draw()
      })
      q('.log-form').addEventListener('submit', (e) => e.preventDefault())
      q('#l-print').addEventListener('click', () => window.print())
      compute()
      draw()
      const off = bindDemand(root)
      // Première visite: la route avance un peu toute seule, pour montrer qu'elle bouge.
      if (!reducedMotion()) gsap.fromTo(pos, { km: 0 }, { km: 9000, duration: 2.2, delay: 0.7, ease: 'power2.inOut', onUpdate: () => ((go.value = String(pos.km)), go.style.setProperty('--v', `${(pos.km / AHEAD) * 100}%`), move()) })
      return () => {
        gsap.killTweensOf(pos)
        off()
      }
    },
  }
}
