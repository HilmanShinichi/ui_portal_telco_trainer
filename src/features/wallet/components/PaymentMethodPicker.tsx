import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/utils/cn'
import type { PaymentMethod } from '../api/walletApi'

type PaymentMethodPickerProps = {
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
  disabled?: boolean
  tone?: 'default' | 'modern'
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

export function PaymentMethodPicker({
  value,
  onChange,
  disabled = false,
  tone = 'default',
}: PaymentMethodPickerProps) {
  const { t } = useTranslation()
  const active = METHODS.find((method) => method.id === value) ?? METHODS[0]
  const modern = tone === 'modern'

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
                modern
                  ? selected
                    ? 'border-2 border-[#b70011] bg-[#FFF6F5] text-[#141b2b]'
                    : 'border-[#E6BDB8] bg-white text-[#5c403c] hover:border-[#b70011]/50'
                  : selected
                    ? 'border-sky-700 bg-sky-50 text-sky-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
              )}
            >
              {selected && <Icon name="check" className={cn('size-4', modern && 'text-[#b70011]')} />}
              {t(method.labelKey)}
            </button>
          )
        })}
      </div>
      <p
        role="status"
        aria-live="polite"
        className={cn(
          'mt-3 rounded-xl px-3 py-2 text-sm',
          modern
            ? 'border border-[#E6BDB8]/50 bg-[#FFF9F8] text-[#5c403c]'
            : 'bg-slate-50 text-slate-600',
        )}
      >
        <strong className={cn('font-semibold', modern ? 'text-[#141b2b]' : 'text-slate-800')}>
          {t(active.labelKey)}:
        </strong>{' '}
        {t(active.descriptionKey)}
      </p>
    </div>
  )
}