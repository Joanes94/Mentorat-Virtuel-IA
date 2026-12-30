import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Award, TrendingUp, BookOpen, MessageCircle, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useOrientationStore } from '@/store'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function Step4Resultats() {
  const { t }    = useTranslation()
  const { resultat, reset } = useOrientationStore()

  if (!resultat) return null

  const { eligibilite, moyennes, filieres_compatibles, resume_mentor } = resultat

  const eligBadge = {
    bourse:  { variant: 'green', label: t('orientation.bourse') },
    secours: { variant: 'amber', label: t('orientation.secours') },
    FEP:     { variant: 'red',   label: t('orientation.fep') },
  }[eligibilite?.type] || { variant: 'gray', label: '—' }

  return (
    <div className="animate-slide-up space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900">Résultats de ton orientation</h2>
        <button onClick={reset} className="btn-ghost text-xs gap-1.5">
          <RotateCcw size={13} /> {t('orientation.back')}
        </button>
      </div>

      {/* Carte éligibilité + moyennes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Éligibilité */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <Award size={16} className="text-brand-500" />
            {t('orientation.eligibilite')}
          </div>
          <Badge variant={eligBadge.variant} className="text-sm py-1 px-3">
            {eligBadge.label}
          </Badge>
          <p className="text-xs text-gray-500 leading-relaxed">
            {eligibilite?.message}
          </p>
          {eligibilite?.rg && (
            <p className="text-xs text-gray-400">Règle appliquée : {eligibilite.rg}</p>
          )}
        </motion.div>

        {/* Moyennes par filière */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-5 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <TrendingUp size={16} className="text-brand-500" />
            {t('orientation.moyenne')}
          </div>
          {moyennes?.map(m => (
            <div key={m.filiere} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600 truncate max-w-[140px]">{m.filiere}</span>
                <span className={cn(
                  'text-sm font-bold',
                  m.moyenne >= 14 ? 'text-green-600' : m.moyenne >= 10 ? 'text-amber-600' : 'text-red-500'
                )}>
                  {m.erreur ? '—' : `${m.moyenne}/20`}
                </span>
              </div>
              {!m.erreur && (
                <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all',
                      m.moyenne >= 14 ? 'bg-green-500' : m.moyenne >= 10 ? 'bg-amber-500' : 'bg-red-400'
                    )}
                    style={{ width: `${(m.moyenne / 20) * 100}%` }}
                  />
                </div>
              )}
              {m.formule && (
                <p className="text-xs text-gray-400 font-mono">{m.formule}</p>
              )}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Filières compatibles */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <BookOpen size={16} className="text-brand-500" />
          {t('orientation.filieres_compat')} ({filieres_compatibles?.length || 0})
        </div>
        <div className="divide-y divide-gray-50">
          {filieres_compatibles?.slice(0, 8).map(f => (
            <div key={f.id} className="py-3 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900">{f.filiere}</p>
                <p className="text-xs text-gray-500 mt-0.5">{f.etablissement}</p>
              </div>
              <div className="flex flex-wrap gap-1 justify-end shrink-0">
                {f.quota_bourse > 0 && (
                  <Badge variant="green">{f.quota_bourse} {t('orientation.quota_bourse')}</Badge>
                )}
                <Badge variant={f.mode_entree === 'Classement' ? 'blue' : 'amber'}>
                  {f.mode_entree === 'Classement' ? t('orientation.mode_classement') : t('orientation.mode_concours')}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Avis du Mentor Virtuel */}
      {resume_mentor && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5 space-y-3 border-l-4 border-l-brand-500"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
            <MessageCircle size={16} className="text-brand-500" />
            {t('orientation.resume_mentor')}
          </div>
          <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
            {resume_mentor}
          </p>
        </motion.div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link to="/chat" className="btn-primary">
          <MessageCircle size={15} />
          Approfondir avec le Mentor
        </Link>
        <Link to="/filieres" className="btn-secondary">
          <BookOpen size={15} />
          Voir tout le catalogue
        </Link>
      </div>
    </div>
  )
}
