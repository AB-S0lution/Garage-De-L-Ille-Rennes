// « Ma demande »: les prestations que la personne met de côté, gardées dans l'onglet (sessionStorage), jamais envoyées.
import { services, type Service } from '../data/services'
import { eur, typo, u } from './dom'
import { ico } from './icons'

const KEY = 'garage-demande'
let ids: string[] = []
try {
  const raw = JSON.parse(sessionStorage.getItem(KEY) || '[]')
  if (Array.isArray(raw)) ids = raw.filter((x) => services.some((s) => s.id === x))
} catch {
  /* stockage refusé: la liste vit en mémoire */
}
const subs = new Set<() => void>()
function commit() {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    /* idem */
  }
  subs.forEach((f) => f())
}

export const demand = {
  has: (id: string) => ids.includes(id),
  toggle(id: string) {
    ids = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]
    commit()
  },
  clear() {
    ids = []
    commit()
  },
  items: (): Service[] => ids.map((id) => services.find((s) => s.id === id)!).filter(Boolean),
  on(f: () => void) {
    subs.add(f)
    return () => void subs.delete(f)
  },
}

export function demandTotal(list = demand.items()) {
  return { min: list.reduce((a, s) => a + s.priceMin, 0), max: list.reduce((a, s) => a + s.priceMax, 0), hours: list.reduce((a, s) => a + s.hours, 0) }
}

export const addButton = (id: string) => {
  const on = demand.has(id)
  return `<button type="button" class="add${on ? ' is-on' : ''}" data-add="${id}" aria-pressed="${on}"><span class="add-i" aria-hidden="true">${ico.plus(16)}</span><span class="add-t">${on ? 'Dans ma demande' : 'Ajouter à ma demande'}</span></button>`
}

const h1 = (h: number) => (Math.round(h * 10) / 10).toLocaleString('fr-FR')

export const demandBarHTML = () =>
  `<aside class="dbar" aria-label="Ma demande" hidden><div class="wrap dbar-in"><p class="dbar-t" aria-live="polite"></p><button type="button" class="dbar-x">Vider</button><a class="btn btn-primary" href="${u('/devis')}">Préparer ma demande${ico.arrow(18)}</a></div></aside>`

/** Branche les boutons « Ajouter » et la barre de la page. */
export function bindDemand(root: HTMLElement): () => void {
  const bar = root.querySelector<HTMLElement>('.dbar')
  const paint = () => {
    root.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((b) => {
      const on = demand.has(b.dataset.add!)
      b.classList.toggle('is-on', on)
      b.setAttribute('aria-pressed', String(on))
      b.querySelector('.add-t')!.textContent = on ? 'Dans ma demande' : 'Ajouter à ma demande'
    })
    if (!bar) return
    const l = demand.items()
    const t = demandTotal(l)
    bar.hidden = !l.length
    document.body.classList.toggle('has-dbar', l.length > 0)
    if (l.length)
      bar.querySelector('.dbar-t')!.innerHTML = typo(`<strong>${l.length} prestation${l.length > 1 ? 's' : ''}</strong> <span>environ ${h1(t.hours)} h, exemple de ${eur(t.min)} à ${eur(t.max)}</span>`)
  }
  const click = (e: Event) => {
    const el = e.target as HTMLElement
    const b = el.closest<HTMLElement>('[data-add]')
    if (b) demand.toggle(b.dataset.add!)
    else if (el.closest('.dbar-x')) demand.clear()
  }
  root.addEventListener('click', click)
  const off = demand.on(paint)
  paint()
  return () => {
    off()
    root.removeEventListener('click', click)
    document.body.classList.remove('has-dbar')
  }
}
