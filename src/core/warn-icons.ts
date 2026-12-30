// Les pictogrammes du tableau de bord, redessinés à la main dans une même grille de 32.
const P: Record<string, string> = {
  'pression-huile': '<path d="M3 13h5l3-3h9l8 5-2.500 2.500L21 16v7H9v-6H5Z"/><path d="M28 19.500c1.700 2.300 1.700 4 0 4s-1.700-1.700 0-4Z" fill="currentColor"/>',
  'temperature-moteur': '<path d="M14 5.500a2 2 0 0 1 4 0V17a4 4 0 1 1-4 0Z"/><path d="M16 11v9M18 8h4M18 12h4M2.500 25c2-1.800 4-1.800 6 0M23.500 25c2-1.800 4-1.800 6 0"/>',
  batterie: '<path d="M4 10h24v15H4ZM8 10V6.500h4V10M20 10V6.500h4V10M8 17h5M19 17h5M21.500 14.500v5"/>',
  freins: '<circle cx="16" cy="16" r="8"/><path d="M16 11.500v5.500M16 20v.2M6.500 7.500a12.500 12.500 0 0 0 0 17M25.500 7.500a12.500 12.500 0 0 1 0 17"/>',
  airbag: '<circle cx="10" cy="7" r="3"/><circle cx="21.500" cy="13" r="5.500"/><path d="M9 12.500 8 22h9l4 6M10 16l6 2M4 13l1.500 13H15"/>',
  abs: '<circle cx="16" cy="16" r="8.500"/><path d="M6 7a13 13 0 0 0 0 18M26 7a13 13 0 0 1 0 18"/><text x="16" y="18.600" text-anchor="middle" font-size="7.400" font-weight="700" fill="currentColor" stroke="none">ABS</text>',
  esp: '<path d="M10 11 12 5.500h8l2 5.500M7.500 11h17v6h-17ZM11 14h.2M21 14h.2M12 20c-4 2.500 3 4.500-1 8M22 20c-4 2.500 3 4.500-1 8"/>',
  'moteur-injection': '<path d="M9 12h3V9M9 9h8M14.500 9v3h4l3 4h3v-3h3v11h-3v-3h-2v4h-11l-3-4H7v-5h2ZM4 14v9M4 18.500h3"/>',
  fap: '<path d="M6 10h20v13H6ZM1.500 16.500H6M26 16.500h4.500"/><g fill="currentColor" stroke="none"><circle cx="11" cy="14" r="1.300"/><circle cx="16" cy="14" r="1.300"/><circle cx="21" cy="14" r="1.300"/><circle cx="11" cy="19" r="1.300"/><circle cx="16" cy="19" r="1.300"/><circle cx="21" cy="19" r="1.300"/></g>',
  prechauffage: '<path d="M2 21h4c5 0 7-13 2.500-13s-2 13 3 13 7-13 2.500-13-2 13 3 13 7-13 2.500-13-2 13 3 13H30"/>',
  'pression-pneus': '<path d="M9 25C3 19 4 11 9 6M23 25c6-6 5-14 0-19M9 25h14M11 25v2.500M16 25v2.500M21 25v2.500M16 9v7.500M16 20.500v.2"/>',
  'liquide-refroidissement': '<path d="M5 9h22v16H5ZM12 9V5h8v4M5 16.500c2.500-2 4.500 2 7.300 0s4.700 2 7.300 0 4.900 2 7.400 0M16 20v.2M10 20.500v.2M22 20.500v.2"/>',
  ceinture: '<circle cx="16" cy="6.500" r="3.500"/><path d="M8.500 28c0-11 1.500-15 7.500-15s7.500 4 7.500 15ZM10 26l12-10"/>',
  'feux-de-route': '<path d="M14.500 7.500c-15 0-15 17 0 17 3.500-5 3.500-12 0-17ZM20.500 9H30M21.500 13.700H30M21.500 18.400H30M20.500 23H30"/>',
  'direction-assistee': '<circle cx="13" cy="16" r="9.500"/><circle cx="13" cy="16" r="2.600"/><path d="M10.500 15 3.700 13.500M15.500 15l6.800-1.500M13 18.600v6.900M27.500 9v9M27.500 22.500v.2"/>',
  'usure-plaquettes': '<circle cx="16" cy="16" r="7"/><path d="M7 8.500a11.500 11.500 0 0 0 0 15M25 8.500a11.500 11.500 0 0 1 0 15" stroke-dasharray="3.500 3" stroke-width="2.800"/>',
  adblue: '<path d="M3 11h17v14H3ZM6 11V7h6v4M20 14h4l3 4M7 20c1.700-1.500 3 1.500 4.700 0s3 1.500 4.300 0"/><path d="M27 21.500c2 2.700 2 4.700 0 4.700s-2-2 0-4.700Z" fill="currentColor"/>',
  antidemarrage: '<circle cx="9" cy="16" r="5.500"/><circle cx="7.800" cy="16" r="1.300"/><path d="M14.500 14.500H29v3h-1.500V21h-3v-3.500h-3V20h-3v-2.500h-4"/>',
  'systeme-hybride': '<path d="M3 21v-5l4-1.500L10.500 9H22l4 5.500 3 1.500v5h-3M10 21h12"/><circle cx="8" cy="21.500" r="2.600"/><circle cx="24" cy="21.500" r="2.600"/><path d="m17 10.500-3.500 5h4l-2 4.500" />',
  'reserve-carburant': '<path d="M6 27V6h12v21M4 27h16M9 9.500h6v5H9ZM18 15h3v7.500a2 2 0 0 0 4 0V11l-4-4"/>',
}

export const warnIcon = (id: string) =>
  `<svg class="warn" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[id] ?? ''}</svg>`
