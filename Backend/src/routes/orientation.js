import { Router } from 'express'
import { z } from 'zod'
import supabase from '../config/supabase.js'
import { calculerMoyenne, detecterTypeFiliere } from '../services/moyenne.js'
import { evaluerEligibiliteComplete } from '../services/eligibilite.js'
import { generateOrientationSummary } from '../services/llm.js'
import { requireConsent, logConsent } from '../middleware/consent.js'

const router = Router()

// ── Schéma de validation de la requête ─────────────────────
const OrientationSchema = z.object({
  consentement_apdp: z.literal(true, {
    errorMap: () => ({ message: 'Le consentement APDP est requis (RG-14).' }),
  }),
  serie: z.enum(['A1', 'A2', 'B', 'C', 'D', 'E', 'F1', 'F2', 'F3', 'F4', 'G1', 'G2', 'G3'], {
    errorMap: () => ({ message: 'Série de baccalauréat invalide.' }),
  }),
  notes: z.record(z.string(), z.number().min(0).max(20)),
  date_naissance: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format date: YYYY-MM-DD'),
  annee_bac: z.number().int().min(2020).max(2030),
  filieres_choisies: z.array(z.string()).min(1).max(3, 'Maximum 3 filières (RG-10).'),
  is_handicape: z.boolean().optional().default(false),
  is_beninois: z.boolean().optional().default(true),
})

/**
 * POST /orientation
 * Calcule la moyenne, vérifie l'éligibilité et retourne les suggestions de filières.
 *
 * Body (JSON) :
 * {
 *   consentement_apdp: true,                  // RG-14
 *   serie: "D",
 *   notes: { SVT: 14, Maths: 16, PCT: 13 },
 *   date_naissance: "2004-03-15",
 *   annee_bac: 2024,
 *   filieres_choisies: ["Médecine Générale", "Pharmacie", "Informatique"],
 *   is_handicape: false,
 *   is_beninois: true
 * }
 */
router.post('/', requireConsent, logConsent, async (req, res) => {
  try {
    // 1. Validation du body
    const parsed = OrientationSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        errors: parsed.error.flatten().fieldErrors,
      })
    }

    const {
      serie,
      notes,
      date_naissance,
      annee_bac,
      filieres_choisies,
      is_handicape,
      is_beninois,
    } = parsed.data

    // 2. Calcul de la moyenne pour chaque filière choisie (RG-03/04)
    const resultatsParFiliere = filieres_choisies.map(nomFiliere => {
      try {
        const typeFiliere = detecterTypeFiliere(nomFiliere)
        const resultat = calculerMoyenne(serie, typeFiliere, notes)
        return { filiere: nomFiliere, ...resultat, erreur: null }
      } catch (err) {
        return { filiere: nomFiliere, moyenne: null, erreur: err.message }
      }
    })

    // 3. Vérification de l'éligibilité aux allocations (RG-06/07/08/09)
    const eligibilite = evaluerEligibiliteComplete({
      dateNaissance: date_naissance,
      anneeBac: annee_bac,
      isHandicape: is_handicape,
      isBeninois: is_beninois,
    })

    // 4. Récupération des filières compatibles depuis Supabase
    const { data: filieresDB, error: dbError } = await supabase
      .from('filieres')
      .select('*')
      .contains('series_json', JSON.stringify([serie]))
      .in('mode_entree', ['Classement', 'Concours'])
      .order('quota_bourse', { ascending: false })
      .limit(15)

    if (dbError) throw dbError

    // 5. Générer un résumé personnalisé via Mistral (RG-15 inclus)
    const moyennePrincipale = resultatsParFiliere.find(r => !r.erreur)?.moyenne ?? null
    const resume = await generateOrientationSummary({
      serie,
      moyenne: moyennePrincipale,
      eligibilite,
      filieres: filieresDB || [],
    })

    // 6. Réponse
    res.json({
      success: true,
      data: {
        serie,
        eligibilite,
        moyennes: resultatsParFiliere,
        filieres_compatibles: filieresDB || [],
        resume_mentor: resume,
      },
    })
  } catch (err) {
    console.error('[POST /orientation]', err)
    res.status(500).json({ success: false, message: err.message })
  }
})

/**
 * POST /orientation/moyenne
 * Calcule uniquement la moyenne de classement (sans LLM, réponse rapide).
 */
router.post('/moyenne', async (req, res) => {
  try {
    const { serie, filiere, notes } = req.body

    if (!serie || !notes) {
      return res.status(400).json({ success: false, message: 'serie et notes sont requis.' })
    }

    const typeFiliere = detecterTypeFiliere(filiere || '')
    const resultat    = calculerMoyenne(serie, typeFiliere, notes)

    res.json({ success: true, data: resultat })
  } catch (err) {
    res.status(400).json({ success: false, message: err.message })
  }
})

export default router
