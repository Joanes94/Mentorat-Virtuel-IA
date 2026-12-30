import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'

import filieresRouter     from './routes/filieres.js'
import orientationRouter  from './routes/orientation.js'
import chatRouter         from './routes/chat.js'

const app  = express()
const PORT = process.env.PORT || 3000

// ── Sécurité & middlewares globaux ─────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? ['https://apresmonbac.bj', 'https://mentor-virtuel.bj']
    : '*',
  methods: ['GET', 'POST', 'DELETE'],
}))
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'))
app.use(express.json({ limit: '10kb' }))

// ── Rate limiting ──────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500,                  // augmenté pour éviter les 429 en dev
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Trop de requêtes. Réessayez dans 15 minutes.' },
})

const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,             // augmenté pour le dev mobile
  message: { success: false, message: 'Limite de messages atteinte. Attendez une minute.' },
})

app.use(limiter)

// ── Routes ─────────────────────────────────────────────────
app.use('/api/filieres',    filieresRouter)
app.use('/api/orientation', orientationRouter)
app.use('/api/chat',        chatLimiter, chatRouter)

// ── Healthcheck ────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Mentor Virtuel API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
  })
})

// ── Route 404 ──────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route introuvable.',
    endpoints: [
      'GET  /health',
      'GET  /api/filieres',
      'GET  /api/filieres/:id',
      'GET  /api/filieres/stats/resume',
      'POST /api/orientation',
      'POST /api/orientation/moyenne',
      'POST /api/chat',
      'GET  /api/chat/:session_id/history',
      'DELETE /api/chat/:session_id',
    ],
  })
})

// ── Gestion globale des erreurs ────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err)
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === 'production'
      ? 'Une erreur interne est survenue.'
      : err.message,
  })
})

// ── Démarrage ──────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║       🎓 Mentor Virtuel API — MESRS Bénin            ║
╠══════════════════════════════════════════════════════╣
║  Serveur    : http://localhost:${PORT}                  ║
║  Santé      : http://localhost:${PORT}/health            ║
║  Filières   : http://localhost:${PORT}/api/filieres      ║
║  Chat       : http://localhost:${PORT}/api/chat          ║
║  Orientation: http://localhost:${PORT}/api/orientation   ║
║  Env        : ${(process.env.NODE_ENV || 'development').padEnd(38)}║
╚══════════════════════════════════════════════════════╝
  `)
})

export default app