/**
 * SERVICE : Calcul de la moyenne de classement
 * Règles RG-03 et RG-04 du Guide National d'Orientation
 *
 * Formule : M = (m1*x + m2*y + m3*z) / (x + y + z)
 * Source   : GNO 2024-2025 p.9
 */

/**
 * Coefficients officiels par série et par filière cible.
 * Source : Guide National d'Orientation 2024-2025 — exemples p.9
 * À compléter avec le décret portant attribution des allocations d'études.
 *
 * Structure : { [serie]: { [type_filiere]: [ {matiere, coeff}, ... ] } }
 */
export const COEFFICIENTS = {
  // ── Série D ────────────────────────────────────────────────
  D: {
    medecine:     [{ matiere: 'SVT', coeff: 5 }, { matiere: 'Maths', coeff: 4 }, { matiere: 'PCT', coeff: 4 }],
    sciences:     [{ matiere: 'Maths', coeff: 5 }, { matiere: 'PCT', coeff: 4 }, { matiere: 'SVT', coeff: 4 }],
    informatique: [{ matiere: 'Maths', coeff: 6 }, { matiere: 'PCT', coeff: 4 }, { matiere: 'SVT', coeff: 3 }],
    agronomie:    [{ matiere: 'SVT', coeff: 5 }, { matiere: 'Maths', coeff: 4 }, { matiere: 'PCT', coeff: 4 }],
    default:      [{ matiere: 'Maths', coeff: 5 }, { matiere: 'SVT', coeff: 4 }, { matiere: 'PCT', coeff: 4 }],
  },
  // ── Série C ────────────────────────────────────────────────
  C: {
    medecine:     [{ matiere: 'SVT', coeff: 2 }, { matiere: 'Maths', coeff: 6 }, { matiere: 'PCT', coeff: 5 }],
    sciences:     [{ matiere: 'Maths', coeff: 6 }, { matiere: 'PCT', coeff: 5 }, { matiere: 'SVT', coeff: 2 }],
    informatique: [{ matiere: 'Maths', coeff: 7 }, { matiere: 'PCT', coeff: 4 }, { matiere: 'SVT', coeff: 2 }],
    agronomie:    [{ matiere: 'SVT', coeff: 3 }, { matiere: 'Maths', coeff: 6 }, { matiere: 'PCT', coeff: 4 }],
    default:      [{ matiere: 'Maths', coeff: 6 }, { matiere: 'PCT', coeff: 5 }, { matiere: 'SVT', coeff: 2 }],
  },
  // ── Série A1 / A2 ──────────────────────────────────────────
  A1: {
    default: [{ matiere: 'Français', coeff: 5 }, { matiere: 'Hist-Géo', coeff: 4 }, { matiere: 'Anglais', coeff: 4 }],
    droit:   [{ matiere: 'Français', coeff: 5 }, { matiere: 'Hist-Géo', coeff: 4 }, { matiere: 'Philo', coeff: 4 }],
  },
  A2: {
    default: [{ matiere: 'Français', coeff: 5 }, { matiere: 'Hist-Géo', coeff: 4 }, { matiere: 'Anglais', coeff: 4 }],
    droit:   [{ matiere: 'Français', coeff: 5 }, { matiere: 'Hist-Géo', coeff: 4 }, { matiere: 'Philo', coeff: 4 }],
  },
  // ── Série B ────────────────────────────────────────────────
  B: {
    default: [{ matiere: 'Economie', coeff: 5 }, { matiere: 'Français', coeff: 4 }, { matiere: 'Maths', coeff: 4 }],
  },
  // ── Séries G ───────────────────────────────────────────────
  G2: {
    default: [{ matiere: 'Etude de cas', coeff: 5 }, { matiere: 'Français', coeff: 4 }, { matiere: 'Anglais', coeff: 4 }],
  },
  G3: {
    default: [{ matiere: 'Etude de cas', coeff: 5 }, { matiere: 'Français', coeff: 4 }, { matiere: 'Anglais', coeff: 4 }],
  },
}

/**
 * Calcule la moyenne de classement d'un bachelier.
 *
 * @param {string} serie          - Série du baccalauréat (ex: 'D', 'C', 'A1')
 * @param {string} typeFiliere    - Type de filière visée (ex: 'medecine', 'informatique', 'default')
 * @param {object} notes          - Notes obtenues { SVT: 14, Maths: 16, PCT: 13, ... }
 * @returns {{ moyenne: number, detail: object, coefficients: Array }}
 */
export function calculerMoyenne(serie, typeFiliere = 'default', notes = {}) {
  const serieUpper = serie.toUpperCase()
  const coeffSerie = COEFFICIENTS[serieUpper]

  if (!coeffSerie) {
    throw new Error(`Série "${serie}" non reconnue. Séries supportées : ${Object.keys(COEFFICIENTS).join(', ')}`)
  }

  const coeffs = coeffSerie[typeFiliere] || coeffSerie.default

  let sommeNotesPonderees = 0
  let sommeCoeffs = 0
  const detail = {}

  for (const { matiere, coeff } of coeffs) {
    const note = notes[matiere]
    if (note === undefined || note === null) {
      throw new Error(`Note manquante pour la matière "${matiere}" (série ${serie}, filière ${typeFiliere})`)
    }
    if (note < 0 || note > 20) {
      throw new Error(`Note invalide pour "${matiere}" : ${note}. Doit être entre 0 et 20.`)
    }
    sommeNotesPonderees += note * coeff
    sommeCoeffs += coeff
    detail[matiere] = { note, coeff, contribution: note * coeff }
  }

  const moyenne = sommeNotesPonderees / sommeCoeffs

  return {
    moyenne: Math.round(moyenne * 100) / 100,
    formule: `M = (${coeffs.map(c => `${notes[c.matiere]}×${c.coeff}`).join(' + ')}) / ${sommeCoeffs}`,
    detail,
    coefficients: coeffs,
    serie: serieUpper,
    typeFiliere,
  }
}

/**
 * Détermine le type de filière à utiliser pour le calcul
 * selon le nom de filière fourni.
 *
 * @param {string} nomFiliere
 * @returns {string} typeFiliere
 */
export function detecterTypeFiliere(nomFiliere) {
  const nom = nomFiliere.toLowerCase()
  if (nom.includes('médecine') || nom.includes('medecine') || nom.includes('pharmacie') || nom.includes('santé')) return 'medecine'
  if (nom.includes('informatique') || nom.includes('logiciel') || nom.includes('réseau') || nom.includes('ia')) return 'informatique'
  if (nom.includes('agro') || nom.includes('agricol') || nom.includes('aqua') || nom.includes('forêt') || nom.includes('élevage')) return 'agronomie'
  if (nom.includes('droit') || nom.includes('science politique')) return 'droit'
  return 'default'
}
