import { useTranslation } from 'react-i18next'
import { Label } from '@/components/atoms/Label'
import { formatMsisdn } from '@/utils/format'
import type { MsisdnOption } from '../api/dashboardApi'

type MsisdnSwitcherProps = {
  value: string
  options: MsisdnOption[]
  onChange: (msisdn: string) => void
  disabled?: boolean
}

export function MsisdnSwitcher({ value, options, onChange, disabled = false }: MsisdnSwitcherProps) {
  const { t } = useTranslation()

  return (
    <div className="w-full sm:w-auto">
      <Label htmlFor="msisdn-switcher" className="mb-1.5">
        {t('dashboard.activeNumber')}
      </Label>
      <select
        id="msisdn-switcher"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none disabled:bg-slate-100 sm:w-auto sm:min-w-64"
      >
        {options.map((option) => (
          <option key={option.msisdn} value={option.msisdn}>
            {formatMsisdn(option.msisdn)} · {option.label} ({option.type})
          </option>
        ))}
      </select>
    </div>
  )
}
