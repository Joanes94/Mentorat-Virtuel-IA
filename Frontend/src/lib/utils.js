import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function formatNumber(n) {
  if (n === null || n === undefined) return '—'
  return n.toLocaleString('fr-FR')
}

export function truncate(str, len = 80) {
  if (!str) return ''
  return str.length > len ? str.slice(0, len) + '…' : str
}

export const SERIES = ['A1', 'A2', 'B', 'C', 'D', 'E', 'F1', 'F2', 'F3', 'F4', 'G1', 'G2', 'G3']

export const SERIES_LABELS = {
  A1: 'A1 — Lettres, Philosophie',
  A2: 'A2 — Lettres, Langues',
  B:  'B — Economie, Sciences Sociales',
  C:  'C — Mathématiques, Sciences Physiques',
  D:  'D — Sciences de la Vie et de la Terre',
  E:  'E — Mathématiques, Technologie',
  F1: 'F1 — Mécanique',
  F2: 'F2 — Electronique',
  F3: 'F3 — Electrotechnique',
  F4: 'F4 — Génie Civil',
  G1: 'G1 — Administration',
  G2: 'G2 — Comptabilité',
  G3: 'G3 — Commerce',
}

export const NOTES_PAR_SERIE = {
  A1: ['Français', 'Hist-Géo', 'Philo'],
  A2: ['Français', 'Hist-Géo', 'Anglais'],
  B:  ['Economie', 'Français', 'Maths'],
  C:  ['Maths', 'PCT', 'SVT'],
  D:  ['SVT', 'Maths', 'PCT'],
  E:  ['Maths', 'PCT', 'Français'],
  F1: ['Maths', 'PCT', 'Français'],
  F2: ['Maths', 'PCT', 'Français'],
  F3: ['Maths', 'PCT', 'Français'],
  F4: ['Maths', 'PCT', 'Français'],
  G1: ['Etude de cas', 'Français', 'Anglais'],
  G2: ['Etude de cas', 'Français', 'Anglais'],
  G3: ['Etude de cas', 'Français', 'Anglais'],
}

export const UNIVERSITES = [
  "Université d'Abomey-Calavi",
  'Université de Parakou',
  'Université Nationale des Sciences, Technologies, Ingénierie et Mathématiques',
  "Université Nationale d'Agriculture",
  "Institut Universitaire d'Enseignement Professionnel",
  'Ecoles Inter-Etats',
  'Université Africaine de Développement Coopératif',
  'Etablissements de Sèmè City',
]
