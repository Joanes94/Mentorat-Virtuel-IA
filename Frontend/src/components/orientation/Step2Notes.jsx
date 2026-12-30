import { useTranslation } from 'react-i18next'
import { useOrientationStore } from '@/store'
import { NOTES_PAR_SERIE } from '@/lib/utils'
import { CalendarDays } from 'lucide-react'

export default function Step2Notes() {
  const { t } = useTranslation()
  const {
    serie, notes, setNotes,
    dateNaissance, setDateNaissance,
    anneeBac, setAnneeBac,
    isHandicape, setIsHandicape,
    consentementApdp, setConsentement,
  } = useOrientationStore()

  const matieres = NOTES_PAR_SERIE[serie] || []

  const handleNote = (matiere, value) => {
    const v = parseFloat(value)
    if (value === '' || (v >= 0 && v <= 20)) {
      setNotes({ ...notes, [matiere]: value === '' ? '' : v })
    }
  }

  return (
    <div className="animate-slide-up space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">{t('orientation.enter_notes')}</h2>
        <p className="text-sm text-gray-500 mt-1">
          Notes du baccalauréat série <strong>{serie}</strong> — sur 20
        </p>
      </div>

      {/* Notes par matière */}
      <div className="space-y-3">
        {matieres.map(matiere => (
          <div key={matiere} className="flex items-center gap-4">
            <label className="w-40 text-sm font-medium text-gray-700 shrink-0">
              {matiere}
            </label>
            <div className="flex items-center gap-3 flex-1">
              <input
                type="number"
                min="0" max="20" step="0.25"
                value={notes[matiere] ?? ''}
                onChange={e => handleNote(matiere, e.target.value)}
                placeholder="0 – 20"
                className="input w-28"
              />
              {/* Barre visuelle */}
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden hidden sm:block">
                <div
                  className="h-full bg-brand-500 rounded-full transition-all duration-300"
                  style={{ width: `${((notes[matiere] || 0) / 20) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-8 text-right">
                {notes[matiere] !== undefined && notes[matiere] !== '' ? `${notes[matiere]}/20` : '—'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Infos personnelles */}
      <div className="border-t border-gray-100 pt-5 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
          <CalendarDays size={15} />
          Informations personnelles (pour le calcul d'éligibilité aux bourses)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t('orientation.date_naissance')}
            </label>
            <input
              type="date"
              value={dateNaissance}
              onChange={e => setDateNaissance(e.target.value)}
              max={`${new Date().getFullYear() - 15}-12-31`}
              className="input"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              {t('orientation.annee_bac')}
            </label>
            <select
              value={anneeBac}
              onChange={e => setAnneeBac(parseInt(e.target.value))}
              className="input"
            >
              {[2024, 2025, 2026].map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Handicap */}
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isHandicape}
            onChange={e => setIsHandicape(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
          />
          <span className="text-sm text-gray-700">{t('orientation.is_handicape')}</span>
        </label>

        {/* Consentement APDP */}
        <label className="flex items-start gap-3 cursor-pointer p-4 bg-amber-50 border border-amber-100 rounded-xl">
          <input
            type="checkbox"
            checked={consentementApdp}
            onChange={e => setConsentement(e.target.checked)}
            className="mt-0.5 w-4 h-4 rounded border-gray-300 text-brand-500 focus:ring-brand-500"
          />
          <span className="text-xs text-amber-800 leading-relaxed">
            <strong>Consentement APDP (obligatoire) — </strong>
            {t('orientation.consent_label')}
          </span>
        </label>
      </div>
    </div>
  )
}
