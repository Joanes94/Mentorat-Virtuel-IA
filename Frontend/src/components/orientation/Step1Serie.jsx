import { useTranslation } from 'react-i18next'
import { useOrientationStore } from '@/store'
import { SERIES, SERIES_LABELS } from '@/lib/utils'
import { cn } from '@/lib/utils'

export default function Step1Serie() {
  const { t } = useTranslation()
  const { serie, setSerie } = useOrientationStore()

  return (
    <div className="animate-slide-up space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t('orientation.select_serie')}</h2>
        <p className="text-sm text-gray-500 mt-1">
          La série détermine les matières et coefficients utilisés pour le calcul de ta moyenne.
        </p>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
        {SERIES.map(s => (
          <button
            key={s}
            onClick={() => setSerie(s)}
            className={cn(
              'flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all',
              'text-sm font-semibold cursor-pointer hover:border-brand-300 hover:bg-brand-50',
              serie === s
                ? 'border-brand-500 bg-brand-50 text-brand-700'
                : 'border-gray-200 bg-white text-gray-700'
            )}
          >
            <span className="text-lg font-bold">{s}</span>
            <span className="text-xs font-normal text-gray-500 mt-0.5 leading-tight text-center hidden sm:block">
              {SERIES_LABELS[s]?.split('—')[1]?.trim().split(',')[0] || ''}
            </span>
          </button>
        ))}
      </div>

      {serie && (
        <div className="p-4 bg-brand-50 border border-brand-100 rounded-xl animate-fade-in">
          <p className="text-sm font-medium text-brand-700">
            Série sélectionnée : <strong>{SERIES_LABELS[serie]}</strong>
          </p>
          <p className="text-xs text-brand-600 mt-1">
            Cliquez sur "Suivant" pour saisir vos notes.
          </p>
        </div>
      )}
    </div>
  )
}
