import { Router } from 'express'
import { z } from 'zod'
import { v4 as uuidv4 } from 'uuid'
import { retrieveFilières, formatContextForLLM } from '../rag/retriever.js'
import { generateResponse } from '../services/llm.js'

const router = Router()

// Historique en mémoire (en prod : remplacer par Redis ou Supabase)
const sessions = new Map()
const SESSION_TTL_MS = 30 * 60 * 1000 // 30 minutes

// ── Schéma de validation ────────────────────────────────────
const ChatSchema = z.object({
  message: z.string().min(2).max(2000),
  session_id: z.string().uuid().optional(),
  filtres: z.object({
    serie:       z.string().optional(),
    universite:  z.string().optional(),
    mode_entree: z.string().optional(),
  }).optional().default({}),
  n_results: z.number().int().min(1).max(10).optional().default(5),
})

/**
 * POST /chat
 * Dialogue avec le Mentor Virtuel — RAG complet.
 *
 * Body (JSON) :
 * {
 *   message: "Quelles filières pour un bachelier D avec 14 de moyenne ?",
 *   session_id: "uuid-optionnel",          // pour maintenir le contexte
 *   filtres: { serie: "D" },              // filtres optionnels pour le RAG
 *   n_results: 5                           // nb de docs récupérés
 * }
 */
router.post('/', async (req, res) => {
  try {
    // 1. Validation
    const parsed = ChatSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        code: 'VALIDATION_ERROR',
        errors: parsed.error.flatten().fieldErrors,
      })
    }

    const { message, session_id, filtres, n_results } = parsed.data

    // 2. Gérer la session (historique)
    const sessionId = session_id || uuidv4()
    let session = sessions.get(sessionId)

    if (!session || Date.now() - session.lastActivity > SESSION_TTL_MS) {
      // Nouvelle session ou expirée
      session = {
        id: sessionId,
        history: [],
        createdAt: Date.now(),
        lastActivity: Date.now(),
      }
    }

    // 3. Récupération des documents pertinents (RAG)
    let ragContext = ''
    let sourcesUtilisees = []
    try {
      const results = await retrieveFilières(message, n_results, filtres)
      sourcesUtilisees = results.map(r => ({
        filiere: r.metadata?.filiere,
        universite: r.metadata?.universite,
        score: r.score,
      }))
      ragContext = formatContextForLLM(results)
    } catch (ragErr) {
      // ChromaDB peut ne pas être démarré — on continue sans RAG
      console.warn('[CHAT] ChromaDB indisponible, mode sans RAG :', ragErr.message)
      ragContext = ''
    }

    // 4. Génération de la réponse Mistral
    const reponse = await generateResponse(message, ragContext, session.history)

    // 5. Mise à jour de l'historique
    session.history.push(
      { role: 'user',      content: message },
      { role: 'assistant', content: reponse  }
    )
    // Limiter l'historique à 20 messages (10 tours)
    if (session.history.length > 20) {
      session.history = session.history.slice(-20)
    }
    session.lastActivity = Date.now()
    sessions.set(sessionId, session)

    // 6. Nettoyage des sessions expirées (toutes les 100 requêtes)
    if (sessions.size % 100 === 0) cleanExpiredSessions()

    res.json({
      success: true,
      session_id: sessionId,
      reponse,
      sources: sourcesUtilisees,
      historique_length: session.history.length / 2, // nb de tours
    })
  } catch (err) {
    console.error('[POST /chat]', err)
    res.status(500).json({ success: false, message: err.message })
  }
})

/**
 * DELETE /chat/:session_id
 * Efface l'historique d'une session (droit à l'oubli — APDP).
 */
router.delete('/:session_id', (req, res) => {
  const deleted = sessions.delete(req.params.session_id)
  res.json({
    success: true,
    message: deleted
      ? 'Session supprimée. Vos données de conversation ont été effacées.'
      : 'Session introuvable ou déjà expirée.',
  })
})

/**
 * GET /chat/:session_id/history
 * Retourne l'historique d'une session.
 */
router.get('/:session_id/history', (req, res) => {
  const session = sessions.get(req.params.session_id)
  if (!session) {
    return res.status(404).json({ success: false, message: 'Session introuvable.' })
  }
  res.json({ success: true, session_id: session.id, history: session.history })
})

function cleanExpiredSessions() {
  const now = Date.now()
  for (const [id, session] of sessions.entries()) {
    if (now - session.lastActivity > SESSION_TTL_MS) {
      sessions.delete(id)
    }
  }
}

export default router
