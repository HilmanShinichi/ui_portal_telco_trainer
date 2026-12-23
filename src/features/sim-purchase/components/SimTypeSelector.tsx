import { useTranslation } from 'react-i18next'
import esimMuted from '@/assets/svg/icons/esim-muted.svg'
import esimPrimary from '@/assets/svg/icons/esim-primary.svg'
import simCardMuted from '@/assets/svg/icons/sim-card-muted.svg'
import simCardPrimary from '@/assets/svg/icons/sim-card-primary.svg'
import { cn } from '@/utils/cn'
import type { SimType } from '../slices/orderDraftSlice'

type SimTypeOption = {
  id: SimType
  titleKey: string
  descriptionKey: string
  iconSelected: string
  iconMuted: string
}

const OPTIONS: SimTypeOption[] = [
  {
    id: 'physical',
    titleKey: 'sim.type.physicalTitle',
    descriptionKey: 'sim.type.physicalDescription',
    iconSelected: simCardPrimary,
    iconMuted: simCardMuted,
  },
  {
    id: 'esim',
    titleKey: 'sim.type.esimTitle',
    descriptionKey: 'sim.type.esimDescription',
    iconSelected: esimPrimary,
    iconMuted: esimMuted,
  },
]

type SimTypeSelectorProps = {
  value: SimType | null
  onChange: (type: SimType) => void
}

export function SimTypeSelector({ value, onChange }: SimTypeSelectorProps) {
  const { t } = useTranslation()

  return (
    <div role="radiogroup" aria-label={t('sim.type.aria')} className="grid gap-5 md:grid-cols-2 lg:gap-6">
      {OPTIONS.map((option) => {
        const selected = value === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={cn(
              'flex min-h-[210px] flex-col justify-between rounded-[24px] border-2 bg-white p-6 text-left transition-colors lg:p-7',
              selected ? 'border-[#b70011]' : 'border-[#E6BDB8] hover:border-[#b70011]/60',
            )}
          >
            <span className="block">
              <span className="mb-5 flex items-start justify-between gap-4">
                <span
                  className={cn(
                    'grid h-14 w-14 shrink-0 place-items-center rounded-full',
                    selected ? 'bg-[#FDE8E6]' : 'bg-[#F1F2F8]',
                  )}
                >
                  <img
                    src={selected ? option.iconSelected : option.iconMuted}
                    alt=""
                    aria-hidden="true"
                    className="h-7 w-7"
                  />
                </span>
                {selected && (
                  <span className="inline-flex items-center rounded-full bg-[#00665e] px-3 py-1 text-xs leading-4 font-semibold text-white lg:text-sm lg:leading-5">
                    {t('sim.type.selected')}
                  </span>
                )}
              </span>
              <span className="block text-xl leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[22px] lg:leading-8">
                {t(option.titleKey)}
              </span>
              <span className="mt-1.5 block text-sm leading-5 text-[#5c403c] lg:text-base lg:leading-6">
                {t(option.descriptionKey)}
              </span>
            </span>
          </button>
        )
      })}
    </div>
  )
}