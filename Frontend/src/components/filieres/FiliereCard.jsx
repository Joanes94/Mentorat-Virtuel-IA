import { useState } from 'react'
import { ChevronDown, ChevronUp, GraduationCap, Users, BookOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import Badge from '@/components/ui/Badge'
import { cn } from '@/lib/utils'

export default function FiliereCard({ filiere: f }) {
  const { t }     = useTranslation()
  const [open, setOpen] = useState(false)

  const series = Array.isArray(f.series_json) ? f.series_json : []
  const debouches = Array.isArray(f.debouches_json) ? f.debouches_json : []
  const matieres = Array.isArray(f.matieres_json)
    ? f.matieres_json
    : typeof f.matieres_json === 'object'
      ? Object.values(f.matieres_json).flat()
      : []

  return (
    <div className={cn(
      'card transition-shadow duration-200',
      open ? 'shadow-md' : 'hover:shadow-md'
    )}>
      {/* En-tête cliquable */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left p-4 flex items-start gap-3"
      >
        <div className="w-9 h-9 bg-brand-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
          <GraduationCap size={16} className="text-brand-500" />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <p className="text-sm font-semibold text-gray-900 leading-snug">{f.filiere}</p>
          <p className="text-xs text-gray-500 truncate">{f.etablissement}</p>
          <div className="flex flex-wrap gap-1.5 mt-1">
            {f.quota_bourse > 0 && (
              <Badge variant="green">
                <Users size={10} className="mr-1" />
                {f.quota_bourse} {t('filieres.bourses')}
              </Badge>
            )}
            {f.quota_aide_fpp > 0 && (
              <Badge variant="blue">{f.quota_aide_fpp} {t('filieres.fpp')}</Badge>
            )}
            <Badge variant={f.mode_entree === 'Classement' ? 'amber' : 'red'}>
              {f.mode_entree === 'Classement' ? t('filieres.classement') : t('filieres.concours')}
            </Badge>
          </div>
        </div>
        <div className="text-gray-400 shrink-0 mt-1">
          {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </div>
      </button>

      {/* Détails dépliables */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3 border-t border-gray-50 pt-3">

              {/* Séries recommandées */}
              {series.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t('filieres.series')}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {series.slice(0, 10).map(s => (
                      <span key={s}
                        className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700 rounded-md">
                        {s}
                      </span>
                    ))}
                    {series.length > 10 && (
                      <span className="text-xs text-gray-400">+{series.length - 10}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Matières */}
              {matieres.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    <BookOpen size={10} className="inline mr-1" />
                    {t('filieres.matieres')}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {matieres.filter(m => typeof m === 'string').slice(0, 6).map(m => (
                      <Badge key={m} variant="brand">{m}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Débouchés */}
              {debouches.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                    {t('filieres.debouches')}
                  </p>
                  <ul className="space-y-0.5">
                    {debouches.slice(0, 5).map((d, i) => (
                      <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                        <span className="mt-1 w-1 h-1 bg-brand-400 rounded-full shrink-0" />
                        {d}
                      </li>
                    ))}
                    {debouches.length > 5 && (
                      <li className="text-xs text-gray-400">
                        + {debouches.length - 5} autres débouchés
                      </li>
                    )}
                  </ul>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
