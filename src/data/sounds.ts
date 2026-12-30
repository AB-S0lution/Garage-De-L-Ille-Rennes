// DONNÉES D'EXEMPLE: bruits imités par ordinateur, à remplacer par de vrais enregistrements d'atelier si le garage le souhaite.
import type { SoundId } from '../core/sound'

export interface SoundKey {
  id: SoundId
  /** ce que la personne dirait au comptoir */
  name: string
  hint: string
  /** symptôme ouvert quand on choisit ce bruit */
  symptom: string
}

export const soundKeys: SoundKey[] = [
  { id: 'grincement', name: 'Ça grince', hint: 'aigu, au freinage', symptom: 'grincement-freinage' },
  { id: 'frottement', name: 'Ça frotte', hint: 'à chaque tour de roue', symptom: 'frottement-metallique' },
  { id: 'claquement', name: 'Ça claque', hint: 'en braquant', symptom: 'claquement-braquage' },
  { id: 'coup', name: 'Ça tape', hint: 'sur les bosses', symptom: 'claquement-dos-dane' },
  { id: 'ronronnement', name: 'Ça ronronne', hint: 'plus fort avec la vitesse', symptom: 'bruit-roulement' },
  { id: 'vibration', name: 'Ça vibre', hint: 'vers 110 km/h', symptom: 'vibration-110' },
  { id: 'cliquetis', name: 'Tic tic tic', hint: 'suit le moteur', symptom: 'cliquetis-moteur' },
  { id: 'sifflement', name: 'Ça siffle', hint: 'quand on accélère', symptom: 'sifflement-moteur' },
  { id: 'rates', name: 'Ça broute', hint: 'au ralenti', symptom: 'ralenti-instable' },
  { id: 'craquement', name: 'Ça craque', hint: 'en passant la vitesse', symptom: 'vitesses-craquent' },
  { id: 'demarreur', name: 'Ça peine', hint: 'au démarrage', symptom: 'demarreur-peine' },
  { id: 'echappement', name: 'Ça gronde', hint: 'sous la voiture', symptom: 'echappement-bruyant' },
]

/** Bruit associé à un symptôme (certains symptômes n'en ont pas: une odeur ne s'écoute pas). */
export const soundOfSymptom: Record<string, SoundId> = {
  ...Object.fromEntries(soundKeys.map((k) => [k.symptom, k.id])),
  'vibration-volant': 'vibration',
  'hybride-vibre-thermique': 'vibration',
  'a-coups-acceleration': 'rates',
  'demarrage-froid': 'demarreur',
  'batterie-faiblit': 'demarreur',
}
