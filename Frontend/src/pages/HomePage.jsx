import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Compass, MessageCircle, BookOpen, Calculator, Award, Globe, ChevronRight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { filieresApi } from '@/lib/api'

const FEATURES = [
  { icon: Calculator, key: 'feature1', color: 'bg-blue-50 text-blue-600' },
  { icon: Award,      key: 'feature2', color: 'bg-amber-50 text-amber-600' },
  { icon: BookOpen,   key: 'feature3', color: 'bg-green-50 text-green-600' },
  { icon: Globe,      key: 'feature4', color: 'bg-purple-50 text-purple-600' },
]

export default function HomePage() {
  const { t } = useTranslation()

  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: filieresApi.stats,
    staleTime: 5 * 60 * 1000,
  })

  const totalFilieres = stats?.data?.total_filieres || 219
  const totalUnis     = stats?.data?.par_universite
    ? Object.keys(stats.data.par_universite).length
    : 8

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-16">

      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6 pt-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-brand-50 border border-brand-100 rounded-full text-sm text-brand-700 font-medium">
          <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" />
          Guide National d'Orientation 2024-2025 — MESRS Bénin
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight">
          {t('home.hero_title')}<br />
          <span className="text-brand-500">{t('home.hero_title2')}</span>
        </h1>

        <p className="text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
          {t('home.hero_sub')}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link to="/orientation" className="btn-primary text-base px-6 py-3">
            <Compass size={18} />
            {t('home.cta_start')}
          </Link>
          <Link to="/chat" className="btn-secondary text-base px-6 py-3">
            <MessageCircle size={18} />
            {t('home.cta_chat')}
          </Link>
        </div>
      </motion.section>

      {/* Stats */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="grid grid-cols-3 gap-4"
      >
        {[
          { value: totalFilieres, label: t('home.stat_filieres'), color: 'text-brand-600' },
          { value: totalUnis,     label: t('home.stat_unis'),     color: 'text-blue-600' },
          { value: '2024-25',     label: t('home.stat_gno'),      color: 'text-green-600' },
        ].map(({ value, label, color }) => (
          <div key={label} className="card p-5 text-center">
            <p className={`text-3xl font-bold ${color}`}>{value}</p>
            <p className="text-xs text-gray-500 mt-1">{label}</p>
          </div>
        ))}
      </motion.section>

      {/* Features */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="grid grid-cols-1 sm:grid-cols-2 gap-5"
      >
        {FEATURES.map(({ icon: Icon, key, color }) => (
          <div key={key} className="card p-5 flex gap-4">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center shrink-0`}>
              <Icon size={20} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">{t(`home.${key}_title`)}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{t(`home.${key}_desc`)}</p>
            </div>
          </div>
        ))}
      </motion.section>

      {/* CTA bas de page */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="card p-8 bg-gradient-to-br from-brand-500 to-brand-700 text-white text-center space-y-4 border-0"
      >
        <h2 className="text-2xl font-bold">Prêt à découvrir ta voie ?</h2>
        <p className="text-brand-100 max-w-md mx-auto">
          Le parcours guidé prend moins de 2 minutes. Saisis ta série, tes notes et tes 3 choix — le Mentor fait le reste.
        </p>
        <Link to="/orientation"
          className="inline-flex items-center gap-2 px-6 py-3 bg-white text-brand-700 font-semibold rounded-xl hover:bg-brand-50 transition-colors">
          Commencer maintenant <ChevronRight size={16} />
        </Link>
      </motion.section>

    </div>
  )
}
