import { useTranslation } from 'react-i18next'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { cn } from '@/utils/cn'
import { formatRupiah } from '@/utils/format'
import type { SimType } from '../slices/orderDraftSlice'

type SimTypeOption = {
  id: SimType
  titleKey: string
  descriptionKey: string
  price: number
  icon: IconName
}

const OPTIONS: SimTypeOption[] = [
  {
    id: 'physical',
    titleKey: 'sim.type.physicalTitle',
    descriptionKey: 'sim.type.physicalDescription',
    price: 35000,
    icon: 'package',
  },
  {
    id: 'esim',
    titleKey: 'sim.type.esimTitle',
    descriptionKey: 'sim.type.esimDescription',
    price: 20000,
    icon: 'sim',
  },
]

type SimTypeSelectorProps = {
  value: SimType | null
  onChange: (type: SimType) => void
}

export function SimTypeSelector({ value, onChange }: SimTypeSelectorProps) {
  const { t } = useTranslation()

  return (
    <div role="radiogroup" aria-label={t('sim.type.aria')} className="grid gap-3 sm:grid-cols-2">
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
              'flex flex-col items-start gap-2 rounded-2xl border-2 bg-white p-5 text-left transition-colors',
              selected ? 'border-sky-700 bg-sky-50' : 'border-slate-200 hover:border-sky-300 hover:bg-slate-50',
            )}
          >
            <span className="flex w-full items-center justify-between">
              <span
                className={cn(
                  'grid size-11 place-items-center rounded-xl',
                  selected ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-600',
                )}
              >
                <Icon name={option.icon} className="size-5" />
              </span>
              {selected && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-800">
                  <Icon name="check" className="size-4" />
                  {t('sim.type.selected')}
                </span>
              )}
            </span>
            <span className="text-base font-bold text-slate-900">{t(option.titleKey)}</span>
            <span className="text-sm text-slate-600">{t(option.descriptionKey)}</span>
            <span className="mt-auto pt-2 text-sm font-semibold text-sky-800">{formatRupiah(option.price)}</span>
          </button>
        )
      })}
    </div>
  )
}
