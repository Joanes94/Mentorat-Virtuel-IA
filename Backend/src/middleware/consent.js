/**
 * MIDDLEWARE : Vérification du consentement APDP
 * Règle RG-14 — Conformité à la loi n°2017-20 portant code du numérique au Bénin
 *
 * Ce middleware vérifie que l'utilisateur a explicitement consenti
 * au traitement de ses données personnelles avant toute interaction
 * impliquant des données sensibles (notes, date de naissance, etc.).
 */

/**
 * Middleware Express — bloque les requêtes sans consentement explicite.
 * Le consentement doit être passé dans le header ou le body.
 *
 * Usage : router.post('/orientation', requireConsent, handler)
 */
export function requireConsent(req, res, next) {
  // Vérifier le consentement dans le body ou le header
  const consentBody  = req.body?.consentement_apdp
  const consentHeader = req.headers['x-apdp-consent']

  const consenti = consentBody === true || consentBody === 'true' ||
                   consentHeader === 'true' || consentHeader === '1'

  if (!consenti) {
    return res.status(403).json({
      success: false,
      code: 'CONSENT_REQUIRED',
      message: 'RG-14 : Votre consentement au traitement de vos données personnelles est requis avant de continuer.',
      detail: `Conformément à la loi n°2017-20 portant code du numérique au Bénin et aux directives de l'APDP,
vos données (notes de baccalauréat, date de naissance) seront utilisées uniquement dans le cadre
de votre orientation universitaire. En envoyant consentement_apdp: true dans votre requête,
vous acceptez ce traitement limité et temporaire.`,
    })
  }

  next()
}

/**
 * Middleware optionnel — journalise le consentement pour audit.
 * À brancher après requireConsent sur les routes sensibles.
 */
export function logConsent(req, _res, next) {
  const sessionId = req.headers['x-session-id'] || 'anonymous'
  console.log(`[APDP-CONSENT] Session=${sessionId} | IP=${req.ip} | Route=${req.path} | ${new Date().toISOString()}`)
  next()
}
