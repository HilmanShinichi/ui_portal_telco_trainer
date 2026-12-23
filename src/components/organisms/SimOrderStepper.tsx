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

  const circleClass = (index: number) => {
    const isCurrent = index === current
    const locked = index > maxReached
    return cn(
      'grid h-10 w-10 shrink-0 place-items-center rounded-full text-base leading-6 font-semibold transition-colors',
      isCurrent && 'bg-[#b70011] text-white',
      !isCurrent && locked && 'border border-[#E6BDB8] text-[#8a6d68]',
      !isCurrent && !locked && 'border border-[#b70011] text-[#b70011]',
    )
  }

  return (
    <>
      <ol aria-label={t('sim.stepsLabel')} className="hidden lg:grid lg:grid-cols-6 lg:gap-4">
        {steps.map((title, index) => {
          const isCurrent = index === current
          const locked = index > maxReached
          return (
            <li key={title} className="flex justify-center">
              <button
                type="button"
                onClick={() => onSelect(index)}
                disabled={locked}
                aria-current={isCurrent ? 'step' : undefined}
                className="group flex flex-col items-center rounded-xl px-2 py-1 text-center disabled:cursor-not-allowed"
              >
                <span className={circleClass(index)}>{index + 1}</span>
                <span
                  className={cn(
                    'mt-2.5 text-sm leading-5',
                    isCurrent ? 'font-semibold text-[#141b2b]' : 'font-medium text-[#5c403c]',
                    !isCurrent && !locked && 'group-hover:text-[#b70011]',
                  )}
                >
                  {title}
                </span>
                {isCurrent && (
                  <span className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
                    {t('sim.currentStep')}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>

      <ol aria-label={t('sim.stepsLabel')} className="space-y-3 lg:hidden">
        {steps.map((title, index) => {
          const isCurrent = index === current
          const locked = index > maxReached
          return (
            <li key={title}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                disabled={locked}
                aria-current={isCurrent ? 'step' : undefined}
                className="flex min-h-11 w-full items-center gap-4 rounded-xl text-left disabled:cursor-not-allowed"
              >
                <span className={circleClass(index)}>{index + 1}</span>
                <span
                  className={cn(
                    'min-w-0 flex-1 text-base leading-6',
                    isCurrent ? 'font-semibold text-[#141b2b]' : 'text-[#5c403c]',
                  )}
                >
                  {title}
                </span>
                {isCurrent && (
                  <span className="shrink-0 text-xs leading-4 font-medium text-[#b70011]">
                    {t('sim.currentStep')}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ol>
    </>
  )
}