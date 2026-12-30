import { useTranslation } from 'react-i18next'
import { useOrientationStore } from '@/store'
import { orientationApi } from '@/lib/api'
import { NOTES_PAR_SERIE } from '@/lib/utils'
import StepIndicator from '@/components/ui/StepIndicator'
import Step1Serie     from '@/components/orientation/Step1Serie'
import Step2Notes     from '@/components/orientation/Step2Notes'
import Step3Filieres  from '@/components/orientation/Step3Filieres'
import Step4Resultats from '@/components/orientation/Step4Resultats'
import Spinner from '@/components/ui/Spinner'
import { AlertCircle } from 'lucide-react'

export default function OrientationPage() {
  const { t } = useTranslation()

  const {
    currentStep, goToStep,
    serie, notes, dateNaissance, anneeBac,
    filieresChoisies, isHandicape, consentementApdp,
    setLoading, setResult, setError, loading, error,
  } = useOrientationStore()

  const steps = [
    t('orientation.step1'),
    t('orientation.step2'),
    t('orientation.step3'),
    t('orientation.step4'),
  ]

  // Validation avant de passer à l'étape suivante
  const canNext = () => {
    if (currentStep === 1) return !!serie
    if (currentStep === 2) {
      const matieres = NOTES_PAR_SERIE[serie] || []
      const allFilled = matieres.every(m => notes[m] !== undefined && notes[m] !== '')
      return allFilled && !!dateNaissance && consentementApdp
    }
    if (currentStep === 3) return filieresChoisies.length > 0
    return false
  }

  const handleNext = async () => {
    if (currentStep < 3) {
      goToStep(currentStep + 1)
      return
    }

    // Étape 3 → lancer l'orientation complète
    setLoading(true)
    setError(null)
    try {
      const res = await orientationApi.orienter({
        consentement_apdp: true,
        serie,
        notes,
        date_naissance: dateNaissance,
        annee_bac: anneeBac,
        filieres_choisies: filieresChoisies,
        is_handicape: isHandicape,
        is_beninois: true,
      })
      setResult(res.data)
      goToStep(4)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-8">

      {/* Titre */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('orientation.title')}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Guide National d'Orientation 2024-2025 — MESRS Bénin
        </p>
      </div>

      {/* Indicateur d'étapes */}
      {currentStep < 4 && (
        <div className="flex justify-center">
          <StepIndicator steps={steps} currentStep={currentStep} />
        </div>
      )}

      {/* Contenu de l'étape */}
      <div className="card p-6">
        {currentStep === 1 && <Step1Serie />}
        {currentStep === 2 && <Step2Notes />}
        {currentStep === 3 && <Step3Filieres />}
        {currentStep === 4 && <Step4Resultats />}
      </div>

      {/* Erreur */}
      {error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-sm text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Navigation */}
      {currentStep < 4 && (
        <div className="flex justify-between items-center">
          <button
            onClick={() => goToStep(currentStep - 1)}
            disabled={currentStep === 1}
            className="btn-secondary disabled:opacity-0"
          >
            {t('orientation.back')}
          </button>

          <button
            onClick={handleNext}
            disabled={!canNext() || loading}
            className="btn-primary min-w-[140px] justify-center"
          >
            {loading
              ? <><Spinner size="sm" />{t('orientation.calculating')}</>
              : currentStep === 3
                ? t('orientation.calculate')
                : t('orientation.next')
            }
          </button>
        </div>
      )}
    </div>
  )
}
