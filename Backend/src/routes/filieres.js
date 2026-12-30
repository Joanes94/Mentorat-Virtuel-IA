import { Router } from 'express'
import supabase from '../config/supabase.js'

const router = Router()

/**
 * GET /filieres
 * Liste toutes les filières avec filtres optionnels.
 *
 * Query params :
 *   - universite  : filtre par université (ex: "Université d'Abomey-Calavi")
 *   - mode        : 'Classement' | 'Concours'
 *   - serie       : série du bac (ex: 'D', 'C', 'A1')
 *   - q           : recherche textuelle sur le nom de la filière
 *   - limit       : nombre de résultats (défaut: 20, max: 100)
 *   - offset      : pagination (défaut: 0)
 */
router.get('/', async (req, res) => {
  try {
    const { universite, mode, serie, q, limit = 20, offset = 0 } = req.query
    const limitNum  = Math.min(parseInt(limit)  || 20, 100)
    const offsetNum = parseInt(offset) || 0

    let query = supabase
      .from('filieres')
      .select('*', { count: 'exact' })
      .order('universite', { ascending: true })
      .order('filiere', { ascending: true })
      .range(offsetNum, offsetNum + limitNum - 1)

    if (universite) {
      query = query.ilike('universite', `%${universite}%`)
    }
    if (mode) {
      query = query.ilike('mode_entree', `%${mode}%`)
    }
    if (q) {
      query = query.ilike('filiere', `%${q}%`)
    }
    if (serie) {
      // Recherche dans le JSONB series_json
      query = query.contains('series_json', JSON.stringify([serie]))
    }

    const { data, error, count } = await query

    if (error) throw error

    res.json({
      success: true,
      total: count,
      limit: limitNum,
      offset: offsetNum,
      data,
    })
  } catch (err) {
    console.error('[GET /filieres]', err)
    res.status(500).json({ success: false, message: err.message })
  }
})

/**
 * GET /filieres/stats/resume
 * Statistiques globales du GNO (utile pour le dashboard).
 */
router.get('/stats/resume', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('filieres')
      .select('universite, mode_entree, quota_bourse, quota_aide_fpp')

    if (error) throw error

    const stats = {
      total_filieres: data.length,
      par_universite: {},
      par_mode: { Classement: 0, Concours: 0, Autre: 0 },
      total_places_bourse: 0,
      total_places_fpp: 0,
    }

    for (const f of data) {
      stats.par_universite[f.universite] = (stats.par_universite[f.universite] || 0) + 1
      if (f.mode_entree === 'Classement') stats.par_mode.Classement++
      else if (f.mode_entree === 'Concours') stats.par_mode.Concours++
      else stats.par_mode.Autre++
      stats.total_places_bourse += f.quota_bourse || 0
      stats.total_places_fpp   += f.quota_aide_fpp || 0
    }

    res.json({ success: true, data: stats })
  } catch (err) {
    console.error('[GET /filieres/stats/resume]', err)
    res.status(500).json({ success: false, message: err.message })
  }
})

/**
 * GET /filieres/:id
 * Retourne une filière par son ID.
 */
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('filieres')
      .select('*')
      .eq('id', req.params.id)
      .single()

    if (error) throw error
    if (!data) return res.status(404).json({ success: false, message: 'Filière introuvable.' })

    res.json({ success: true, data })
  } catch (err) {
    console.error('[GET /filieres/:id]', err)
    res.status(500).json({ success: false, message: err.message })
  }
})



export default router
