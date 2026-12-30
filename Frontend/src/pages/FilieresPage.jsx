import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useQuery } from '@tanstack/react-query'
import { Search, SlidersHorizontal } from 'lucide-react'
import { filieresApi } from '@/lib/api'
import { SERIES, UNIVERSITES } from '@/lib/utils'
import FiliereCard from '@/components/filieres/FiliereCard'
import Spinner from '@/components/ui/Spinner'

const MODES = ['Classement', 'Concours']
const PAGE_SIZE = 20

export default function FilieresPage() {
  const { t } = useTranslation()
  const [search,    setSearch]    = useState('')
  const [universite, setUniversite] = useState('')
  const [serie,     setSerie]     = useState('')
  const [mode,      setMode]      = useState('')
  const [offset,    setOffset]    = useState(0)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['filieres', search, universite, serie, mode, offset],
    queryFn:  () => filieresApi.list({
      q:          search || undefined,
      universite: universite || undefined,
      serie:      serie || undefined,
      mode:       mode || undefined,
      limit:      PAGE_SIZE,
      offset,
    }),
    keepPreviousData: true,
  })

  const filieres = data?.data || []
  const total    = data?.total || 0
  const totalPages = Math.ceil(total / PAGE_SIZE)
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1

  const resetFilters = () => {
    setSearch(''); setUniversite(''); setSerie(''); setMode(''); setOffset(0)
  }

  const hasFilters = search || universite || serie || mode

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('filieres.title')}</h1>
        <p className="text-sm text-gray-500 mt-1">{t('filieres.subtitle')}</p>
      </div>

      {/* Filtres */}
      <div className="card p-4 space-y-3">
        {/* Barre de recherche */}
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setOffset(0) }}
            placeholder={t('filieres.search')}
            className="input pl-9"
          />
        </div>

        {/* Filtres en grille */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <SlidersHorizontal size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={universite}
              onChange={e => { setUniversite(e.target.value); setOffset(0) }}
              className="input pl-8 text-sm"
            >
              <option value="">{t('filieres.filter_uni')}</option>
              {UNIVERSITES.map(u => (
                <option key={u} value={u}>{u.replace("Université Nationale des Sciences, Technologies, Ingénierie et Mathématiques", "UNSTIM")}</option>
              ))}
            </select>
          </div>

          <select
            value={serie}
            onChange={e => { setSerie(e.target.value); setOffset(0) }}
            className="input text-sm"
          >
            <option value="">{t('filieres.filter_serie')}</option>
            {SERIES.map(s => <option key={s} value={s}>Série {s}</option>)}
          </select>

          <select
            value={mode}
            onChange={e => { setMode(e.target.value); setOffset(0) }}
            className="input text-sm"
          >
            <option value="">{t('filieres.filter_mode')}</option>
            {MODES.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>

        {/* Reset + compteur */}
        <div className="flex items-center justify-between">
          <p className="text-xs text-gray-500">
            {isLoading ? '…' : `${total} filière${total > 1 ? 's' : ''}`} trouvée{total > 1 ? 's' : ''}
          </p>
          {hasFilters && (
            <button onClick={resetFilters} className="text-xs text-brand-500 hover:text-brand-700">
              Effacer les filtres
            </button>
          )}
        </div>
      </div>

      {/* Résultats */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Spinner size="lg" /></div>
      ) : isError ? (
        <div className="text-center py-12 text-red-500 text-sm">{t('common.error')}</div>
      ) : filieres.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">{t('filieres.no_results')}</div>
      ) : (
        <div className="space-y-3">
          {filieres.map(f => <FiliereCard key={f.id} filiere={f} />)}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
            disabled={offset === 0}
            className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
          >
            ← Précédent
          </button>
          <span className="text-sm text-gray-500">
            Page {currentPage} / {totalPages}
          </span>
          <button
            onClick={() => setOffset(offset + PAGE_SIZE)}
            disabled={offset + PAGE_SIZE >= total}
            className="btn-secondary text-sm px-4 py-2 disabled:opacity-40"
          >
            Suivant →
          </button>
        </div>
      )}
    </div>
  )
}
