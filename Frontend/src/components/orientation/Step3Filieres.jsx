import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { X, Plus, Search } from 'lucide-react'
import { useOrientationStore } from '@/store'
import { filieresApi } from '@/lib/api'
import { cn } from '@/lib/utils'
import Badge from '@/components/ui/Badge'
import Spinner from '@/components/ui/Spinner'

export default function Step3Filieres() {
  const { t } = useTranslation()
  const { serie, filieresChoisies, addFiliere, removeFiliere } = useOrientationStore()
  const [search, setSearch] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['filieres', serie, search],
    queryFn: () => filieresApi.list({
      serie,
      q: search || undefined,
      limit: 30,
    }),
  })

  const filieres = data?.data || []

  return (
    <div className="animate-slide-up space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t('orientation.choose_filieres')}</h2>
        <p className="text-sm text-gray-500 mt-1">{t('orientation.max_filieres')}</p>
      </div>

      {/* Filières choisies */}
      {filieresChoisies.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Mes choix ({filieresChoisies.length}/3)
          </p>
          <div className="flex flex-col gap-2">
            {filieresChoisies.map((f, i) => (
              <div key={f}
                className="flex items-center justify-between p-3 bg-brand-50 border border-brand-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 bg-brand-500 text-white rounded-full text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="text-sm font-medium text-brand-800">{f}</span>
                </div>
                <button onClick={() => removeFiliere(f)}
                  className="p-1 rounded-lg hover:bg-brand-100 text-brand-400 hover:text-brand-600 transition-colors">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recherche */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={t('filieres.search')}
          className="input pl-9"
        />
      </div>

      {/* Liste des filières */}
      {isLoading ? (
        <div className="flex justify-center py-8"><Spinner /></div>
      ) : (
        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {filieres.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">{t('filieres.no_results')}</p>
          ) : (
            filieres.map(f => {
              const selected = filieresChoisies.includes(f.filiere)
              const full     = filieresChoisies.length >= 3 && !selected
              return (
                <button
                  key={f.id}
                  onClick={() => !full && !selected && addFiliere(f.filiere)}
                  disabled={full}
                  className={cn(
                    'w-full text-left p-3 rounded-xl border transition-all',
                    selected
                      ? 'border-brand-300 bg-brand-50 opacity-60 cursor-default'
                      : full
                        ? 'border-gray-100 bg-gray-50 opacity-40 cursor-not-allowed'
                        : 'border-gray-200 bg-white hover:border-brand-200 hover:bg-brand-50/50 cursor-pointer'
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{f.filiere}</p>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{f.etablissement}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {f.quota_bourse > 0 && (
                        <Badge variant="green">{f.quota_bourse} {t('filieres.bourses')}</Badge>
                      )}
                      <Badge variant={f.mode_entree === 'Classement' ? 'blue' : 'amber'}>
                        {f.mode_entree === 'Classement' ? t('filieres.classement') : t('filieres.concours')}
                      </Badge>
                      {!selected && !full && (
                        <Plus size={16} className="text-brand-400" />
                      )}
                    </div>
                  </div>
                </button>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
