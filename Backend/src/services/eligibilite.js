/**
 * SERVICE : Vérification d'éligibilité aux allocations universitaires
 * Règles RG-06, RG-07, RG-08, RG-09
 */

/**
 * Vérifie si un bachelier est éligible à une bourse nationale (Licence).
 * RG-06 : âge max 21 ans au 31/12 de l'année d'obtention du bac.
 * RG-08 : bonification de 2 ans pour les personnes en situation de handicap.
 * RG-09 : réservé aux citoyens de nationalité béninoise.
 *
 * @param {object} params
 * @param {string} params.dateNaissance   - Date de naissance ISO (ex: '2003-05-14')
 * @param {number} params.anneeBac        - Année d'obtention du baccalauréat
 * @param {boolean} params.isHandicape    - Situation de handicap (RG-08)
 * @param {boolean} params.isBeninois     - Nationalité béninoise (RG-09)
 * @returns {object}
 */
export function verifierEligibiliteBourse(params) {
  const { dateNaissance, anneeBac, isHandicape = false, isBeninois = true } = params

  // RG-09 : nationalité béninoise obligatoire
  if (!isBeninois) {
    return {
      eligible: false,
      type: null,
      raison: 'RG-09 : Les allocations nationales sont réservées aux citoyens de nationalité béninoise.',
    }
  }

  const dateRef = new Date(`${anneeBac}-12-31`)
  const naissance = new Date(dateNaissance)
  let age = dateRef.getFullYear() - naissance.getFullYear()
  const moisDiff = dateRef.getMonth() - naissance.getMonth()
  if (moisDiff < 0 || (moisDiff === 0 && dateRef.getDate() < naissance.getDate())) {
    age--
  }

  // RG-08 : bonification handicap
  const ageLimit = isHandicape ? 23 : 21 // 21 + 2 ans de bonification

  if (age <= ageLimit) {
    return {
      eligible: true,
      type: 'bourse',
      age,
      ageLimit,
      isHandicape,
      message: `Éligible à une bourse nationale (${age} ans ≤ ${ageLimit} ans au 31/12/${anneeBac}).`,
      rg: isHandicape ? 'RG-06 + RG-08' : 'RG-06',
    }
  }

  // Vérifier secours / aide universitaire (RG-07 : 26 ans max)
  return verifierEligibiliteSecours({ dateNaissance, anneeBac: anneeBac, isHandicape, isBeninois })
}

/**
 * Vérifie l'éligibilité à une aide universitaire (secours).
 * RG-07 : âge max 26 ans au 31/12 de l'année d'inscription.
 * RG-08 : bonification de 2 ans pour les personnes en situation de handicap.
 *
 * @param {object} params
 * @returns {object}
 */
export function verifierEligibiliteSecours(params) {
  const { dateNaissance, anneeBac, isHandicape = false, isBeninois = true } = params

  if (!isBeninois) {
    return {
      eligible: false,
      type: null,
      raison: 'RG-09 : Réservé aux citoyens béninois.',
    }
  }

  const dateRef = new Date(`${anneeBac}-12-31`)
  const naissance = new Date(dateNaissance)
  let age = dateRef.getFullYear() - naissance.getFullYear()
  const moisDiff = dateRef.getMonth() - naissance.getMonth()
  if (moisDiff < 0 || (moisDiff === 0 && dateRef.getDate() < naissance.getDate())) {
    age--
  }

  const ageLimit = isHandicape ? 28 : 26 // RG-07 + RG-08

  if (age <= ageLimit) {
    return {
      eligible: true,
      type: 'secours',
      age,
      ageLimit,
      isHandicape,
      message: `Éligible à une aide universitaire / secours (${age} ans ≤ ${ageLimit} ans au 31/12/${anneeBac}).`,
      rg: isHandicape ? 'RG-07 + RG-08' : 'RG-07',
    }
  }

  return {
    eligible: false,
    type: null,
    age,
    ageLimit,
    message: `Non éligible aux allocations (${age} ans > ${ageLimit} ans). Inscription en formation entièrement payante (FEP) possible.`,
    rg: 'RG-06 + RG-07',
  }
}

/**
 * Résumé complet de l'éligibilité d'un bachelier.
 * Retourne le meilleur statut possible : bourse > secours > FEP.
 *
 * @param {object} params
 * @returns {object}
 */
export function evaluerEligibiliteComplete(params) {
  const bourse  = verifierEligibiliteBourse(params)
  if (bourse.eligible && bourse.type === 'bourse') return bourse

  const secours = verifierEligibiliteSecours(params)
  if (secours.eligible) return secours

  return {
    eligible: false,
    type: 'FEP',
    message: 'Non éligible aux allocations nationales. Inscription possible en Formation Entièrement Payante (FEP).',
    conseil: 'Consultez les établissements privés agréés ou les formations à titre payant disponibles dans le guide.',
  }
}
