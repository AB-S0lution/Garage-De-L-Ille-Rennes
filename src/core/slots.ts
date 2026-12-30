// Créneaux d'exemple: calculés à partir des vrais horaires et jours fériés, mais les places libres sont inventées.
import { holidays, hours } from '../data/hours'

export interface SlotDay {
  iso: string
  date: Date
  slots: Array<{ t: string; free: boolean }>
}

const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export function nextDays(n: number, from = new Date()): SlotDay[] {
  const out: SlotDay[] = []
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 12)
  for (let guard = 0; out.length < n && guard < 40; guard++) {
    d.setDate(d.getDate() + 1)
    const iso = isoOf(d)
    const day = hours.find((h) => h.dow === d.getDay())
    if (!day?.slots.length || holidays.includes(iso)) continue
    const starts = [480, 540, 600, 660, 780, 840, 900, 960, 1020]
    const key = d.getDate() * 7 + d.getMonth() * 13
    out.push({
      iso,
      date: new Date(d),
      slots: starts
        .filter((s) => day.slots.some(([a, b]) => s >= a && s < b))
        .map((s, i) => ({ t: `${s / 60} h`, free: (key + i * 5 + ((i * key) % 4)) % 3 !== 0 })),
    })
  }
  return out
}
