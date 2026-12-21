import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

type SimOrderStepperProps = {
  steps: string[]
  current: number
  maxReached: number
  onSelect: (index: number) => void
}

export function SimOrderStepper({ steps, current, maxReached, onSelect }: SimOrderStepperProps) {
  const { t } = useTranslation()

  return (
    <ol className="flex flex-wrap gap-2" aria-label={t('sim.stepsLabel')}>
      {steps.map((title, index) => {
        const isCurrent = index === current
        const isDone = index < current
        const locked = index > maxReached
        return (
          <li key={title}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              disabled={locked}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'rounded-xl border px-3 py-2 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                isCurrent && 'border-sky-700 bg-sky-700 text-white',
                isDone && 'border-emerald-300 bg-emerald-50 text-emerald-800',
                !isCurrent && !isDone && 'border-slate-300 bg-white text-slate-600 hover:bg-slate-100',
              )}
            >
              {index + 1}. {title}
            </button>
          </li>
        )
      })}
    </ol>
  )
}
