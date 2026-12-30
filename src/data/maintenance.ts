// DONNÉES D'EXEMPLE: intervalles d'entretien courants, à remplacer par ceux des constructeurs.

export type CarEnergy = 'essence' | 'diesel' | 'hybride' | 'gpl'

export interface MaintenanceOp {
  id: string
  name: string
  /** intervalle en kilomètres */
  km: number
  /** intervalle en années (null: seulement au kilométrage) */
  years: number | null
  energies: CarEnergy[]
  /** prestation du catalogue */
  service: string
  why: string
}

const all: CarEnergy[] = ['essence', 'diesel', 'hybride', 'gpl']

export const maintenance: MaintenanceOp[] = [
  { id: 'vidange', name: 'Vidange et filtre à huile', km: 15000, years: 1, energies: all, service: 'vidange-filtres', why: 'L’huile perd son pouvoir de graissage, même quand on roule peu.' },
  { id: 'habitacle', name: 'Filtre d’habitacle', km: 15000, years: 1, energies: all, service: 'filtre-habitacle', why: 'Saturé, il embue les vitres et fatigue la ventilation.' },
  { id: 'air', name: 'Filtre à air', km: 30000, years: 3, energies: all, service: 'vidange-filtres', why: 'Un moteur qui respire mal consomme plus.' },
  { id: 'gasoil', name: 'Filtre à gazole', km: 40000, years: 3, energies: ['diesel'], service: 'entretien-diesel', why: 'Il protège la pompe et les injecteurs, qui coûtent bien plus cher que lui.' },
  { id: 'gpl', name: 'Filtres du circuit GPL', km: 20000, years: 2, energies: ['gpl'], service: 'filtre-gpl', why: 'Ils retiennent les dépôts lourds du gaz avant le détendeur.' },
  { id: 'liquide-frein', name: 'Liquide de frein', km: 60000, years: 2, energies: all, service: 'purge-liquide-frein', why: 'Il absorbe l’humidité de l’air. Trop vieux, il bout et la pédale devient molle.' },
  { id: 'bougies', name: 'Bougies d’allumage', km: 60000, years: 5, energies: ['essence', 'gpl', 'hybride'], service: 'bougies-allumage', why: 'Des électrodes usées donnent des ratés et fatiguent les bobines.' },
  { id: 'plaquettes', name: 'Contrôle des freins', km: 20000, years: 1, energies: ['essence', 'diesel', 'gpl'], service: 'plaquettes-avant', why: 'Nous mesurons la garniture restante et nous vous la montrons.' },
  { id: 'freins-hybrides', name: 'Nettoyage des freins d’hybride', km: 20000, years: 1, energies: ['hybride'], service: 'freins-hybrides', why: 'Le moteur électrique freine à leur place: ils s’oxydent faute de servir.' },
  { id: 'batterie-filtre', name: 'Filtre de batterie hybride', km: 30000, years: 2, energies: ['hybride'], service: 'refroidissement-batterie-hybride', why: 'Bouché, il laisse chauffer la batterie.' },
  { id: 'refroidissement', name: 'Liquide de refroidissement', km: 100000, years: 5, energies: all, service: 'purge-refroidissement', why: 'Ses additifs contre la corrosion s’épuisent avec le temps.' },
  { id: 'distribution', name: 'Courroie de distribution et pompe à eau', km: 120000, years: 10, energies: ['essence', 'diesel', 'gpl'], service: 'distribution', why: 'Si elle casse, le moteur casse avec elle. Certaines voitures ont une chaîne: nous vérifions.' },
  { id: 'accessoires', name: 'Courroie d’accessoires', km: 90000, years: 7, energies: ['essence', 'diesel', 'gpl'], service: 'courroie-accessoires', why: 'Elle entraîne l’alternateur et la climatisation.' },
  { id: 'amortisseurs', name: 'Contrôle des amortisseurs', km: 80000, years: null, energies: all, service: 'amortisseurs', why: 'Ils s’usent si lentement que l’on ne s’en rend pas compte.' },
  { id: 'fap', name: 'Contrôle du filtre à particules', km: 90000, years: null, energies: ['diesel'], service: 'fap', why: 'Nous lisons son taux de remplissage à la valise.' },
]
