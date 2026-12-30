// DONNÉES D'EXEMPLE: dossiers inventés pour la démonstration. Aucun client, aucune plaque, aucun prix réel.
import type { PaintId } from '../core/car'
import type { ZoneId } from './families'

export type StepId = 'recu' | 'diagnostic' | 'devis' | 'travaux' | 'essai' | 'pret'

export const suiviSteps: Array<{ id: StepId; name: string }> = [
  { id: 'recu', name: 'Voiture reçue' },
  { id: 'diagnostic', name: 'Diagnostic' },
  { id: 'devis', name: 'Votre accord' },
  { id: 'travaux', name: 'Travaux' },
  { id: 'essai', name: 'Essai sur route' },
  { id: 'pret', name: 'Prête' },
]

export interface DevisLine {
  id: string
  label: string
  detail: string
  price: number
  level: 'urgent' | 'à prévoir' | 'peut attendre'
}

export interface Dossier {
  ref: string
  car: string
  paint: PaintId
  reason: string
  step: StepId
  zone: ZoneId
  /** notes de l'atelier, de la plus ancienne à la plus récente */
  log: Array<{ at: string; step: StepId; text: string }>
  lines: DevisLine[]
}

export const dossiers: Dossier[] = [
  {
    ref: 'DÉMO 041',
    car: 'Citadine essence, 2015',
    paint: 'sable',
    reason: 'Ça grince au freinage depuis deux semaines.',
    step: 'devis',
    zone: 'freinage',
    log: [
      { at: '8 h 10', step: 'recu', text: 'Voiture reçue, clés au tableau. Essai fait avec vous: le bruit vient de l’avant.' },
      { at: '9 h 05', step: 'diagnostic', text: 'Plaquettes avant à 2 mm et glacées. Les disques sont au-dessus de la cote minimale: on les garde.' },
      { at: '9 h 20', step: 'devis', text: 'Devis préparé. La pièce est sur le comptoir, elle vous attend.' },
    ],
    lines: [
      { id: 'a', label: 'Plaquettes avant', detail: 'garniture à 2 mm', price: 118, level: 'urgent' },
      { id: 'b', label: 'Purge du liquide de frein', detail: 'liquide de quatre ans', price: 64, level: 'à prévoir' },
      { id: 'c', label: 'Balais d’essuie-glace', detail: 'caoutchouc fendu', price: 32, level: 'peut attendre' },
    ],
  },
  {
    ref: 'DÉMO 042',
    car: 'Break diesel, 2013',
    paint: 'ardoise',
    reason: 'Voyant orange et perte de puissance sur la rocade.',
    step: 'travaux',
    zone: 'echappement-fap',
    log: [
      { at: 'hier, 14 h', step: 'recu', text: 'Voiture reçue. Mode dégradé confirmé à l’essai.' },
      { at: 'hier, 15 h 30', step: 'diagnostic', text: 'Filtre rempli à 88 %. La cause est en amont: vanne EGR collée ouverte.' },
      { at: 'hier, 16 h', step: 'devis', text: 'Vous avez accepté le nettoyage de la vanne et du filtre. Pas de remplacement.' },
      { at: '10 h 15', step: 'travaux', text: 'Vanne nettoyée, elle bouge librement. Filtre en cours de traitement.' },
    ],
    lines: [
      { id: 'a', label: 'Nettoyage de la vanne EGR', detail: 'collée par la suie', price: 142, level: 'urgent' },
      { id: 'b', label: 'Traitement du filtre à particules', detail: 'rempli à 88 %', price: 210, level: 'urgent' },
      { id: 'c', label: 'Filtre à air', detail: 'gris, encore correct', price: 28, level: 'peut attendre' },
    ],
  },
  {
    ref: 'DÉMO 043',
    car: 'Berline hybride, 2019',
    paint: 'granit',
    reason: 'Révision annuelle et freins qui râpent le matin.',
    step: 'essai',
    zone: 'hybride-gpl',
    log: [
      { at: '8 h', step: 'recu', text: 'Voiture reçue pour sa révision.' },
      { at: '8 h 40', step: 'diagnostic', text: 'Disques arrière oxydés: ils servent peu sur une hybride. Batterie dans les normes.' },
      { at: '9 h', step: 'devis', text: 'Accord donné pour la révision et le nettoyage des freins.' },
      { at: '11 h 10', step: 'travaux', text: 'Vidange faite, étriers nettoyés et graissés, filtre de batterie changé.' },
      { at: '11 h 45', step: 'essai', text: 'Essai en cours autour des Gayeulles.' },
    ],
    lines: [
      { id: 'a', label: 'Révision hybride', detail: 'huile, filtre, contrôles', price: 189, level: 'à prévoir' },
      { id: 'b', label: 'Nettoyage des freins arrière', detail: 'corrosion de surface', price: 74, level: 'à prévoir' },
      { id: 'c', label: 'Filtre de ventilation de batterie', detail: 'poussière et poils de chien', price: 46, level: 'à prévoir' },
    ],
  },
  {
    ref: 'DÉMO 044',
    car: 'Compacte essence, 2011',
    paint: 'ille',
    reason: 'Distribution à faire, 148 000 km.',
    step: 'diagnostic',
    zone: 'moteur-distribution',
    log: [
      { at: '13 h 05', step: 'recu', text: 'Voiture reçue. Vous n’avez pas la facture de la dernière courroie.' },
      { at: '13 h 40', step: 'diagnostic', text: 'Carter déposé: courroie craquelée sur le dos, trace de liquide sous la pompe à eau.' },
    ],
    lines: [
      { id: 'a', label: 'Kit de distribution et pompe à eau', detail: 'courroie craquelée', price: 486, level: 'urgent' },
      { id: 'b', label: 'Courroie d’accessoires', detail: 'démontée de toute façon', price: 58, level: 'à prévoir' },
      { id: 'c', label: 'Bougies d’allumage', detail: 'à 70 000 km', price: 72, level: 'peut attendre' },
    ],
  },
  {
    ref: 'DÉMO 045',
    car: 'Monospace diesel, 2012',
    paint: 'argent',
    reason: 'Ça tape à l’avant sur les dos-d’âne.',
    step: 'pret',
    zone: 'pneus-suspension',
    log: [
      { at: 'lundi, 9 h', step: 'recu', text: 'Voiture reçue. Bruit reproduit rue de Fougères.' },
      { at: 'lundi, 10 h', step: 'diagnostic', text: 'Biellettes avant avec du jeu. Amortisseurs secs, silent-blocs sains.' },
      { at: 'lundi, 10 h 15', step: 'devis', text: 'Accord donné pour les deux biellettes.' },
      { at: 'lundi, 11 h 30', step: 'travaux', text: 'Biellettes neuves posées et serrées au couple, roues au sol.' },
      { at: 'lundi, 11 h 50', step: 'essai', text: 'Plus de bruit sur les mêmes ralentisseurs.' },
      { at: 'lundi, 12 h', step: 'pret', text: 'Voiture prête. Les anciennes biellettes sont dans un sachet sur le siège.' },
    ],
    lines: [
      { id: 'a', label: 'Deux biellettes avant', detail: 'jeu dans la rotule', price: 96, level: 'urgent' },
      { id: 'b', label: 'Permutation des pneus', detail: 'usure avant plus forte', price: 24, level: 'peut attendre' },
    ],
  },
]
