import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/utils/cn'
import type { PaymentMethod } from '../api/walletApi'

type PaymentMethodPickerProps = {
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
  disabled?: boolean
}

const METHODS: Array<{ id: PaymentMethod; labelKey: string; descriptionKey: string }> = [
  {
    id: 'qris',
    labelKey: 'wallet.methods.qris.label',
    descriptionKey: 'wallet.methods.qris.description',
  },
  {
    id: 'va',
    labelKey: 'wallet.methods.va.label',
    descriptionKey: 'wallet.methods.va.description',
  },
  {
    id: 'cc',
    labelKey: 'wallet.methods.cc.label',
    descriptionKey: 'wallet.methods.cc.description',
  },
]

export function PaymentMethodPicker({ value, onChange, disabled = false }: PaymentMethodPickerProps) {
  const { t } = useTranslation()
  const active = METHODS.find((method) => method.id === value) ?? METHODS[0]

  return (
    <div>
      <div role="radiogroup" aria-label={t('wallet.methods.aria')} className="grid gap-2 sm:grid-cols-3">
        {METHODS.map((method) => {
          const selected = method.id === value
          return (
            <button
              key={method.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(method.id)}
              className={cn(
                'flex min-h-12 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                selected
                  ? 'border-sky-700 bg-sky-50 text-sky-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
              )}
            >
              {selected && <Icon name="check" className="size-4" />}
              {t(method.labelKey)}
            </button>
          )
        })}
      </div>
      <p role="status" aria-live="polite" className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
        <strong className="font-semibold text-slate-800">{t(active.labelKey)}:</strong> {t(active.descriptionKey)}
      </p>
    </div>
  )
}
