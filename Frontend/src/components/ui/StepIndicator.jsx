import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function StepIndicator({ steps, currentStep }) {
  return (
    <div className="flex items-center gap-0">
      {steps.map((label, i) => {
        const step    = i + 1
        const done    = step < currentStep
        const active  = step === currentStep
        const last    = i === steps.length - 1

        return (
          <div key={step} className="flex items-center">
            {/* Cercle */}
            <div className="flex flex-col items-center gap-1">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all',
                done   && 'bg-brand-500 text-white',
                active && 'bg-brand-500 text-white ring-4 ring-brand-100',
                !done && !active && 'bg-gray-100 text-gray-400',
              )}>
                {done ? <Check size={14} strokeWidth={3} /> : step}
              </div>
              <span className={cn(
                'text-xs font-medium whitespace-nowrap hidden sm:block',
                active ? 'text-brand-600' : 'text-gray-400'
              )}>
                {label}
              </span>
            </div>

            {/* Ligne de connexion */}
            {!last && (
              <div className={cn(
                'w-12 sm:w-20 h-0.5 mx-1 mb-4 transition-colors',
                done ? 'bg-brand-500' : 'bg-gray-200'
              )} />
            )}
          </div>
        )
      })}
    </div>
  )
}
