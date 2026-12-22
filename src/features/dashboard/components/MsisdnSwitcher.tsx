import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { maskMsisdn } from '@/utils/format'
import type { MsisdnOption } from '../api/dashboardApi'

type MsisdnSwitcherProps = {
  value: string
  options: MsisdnOption[]
  onChange: (msisdn: string) => void
  disabled?: boolean
  /** `catalog` = tombol putih di atas hero katalog paket. */
  variant?: 'default' | 'catalog'
}

export function MsisdnSwitcher({
  value,
  options,
  onChange,
  disabled = false,
  variant = 'default',
}: MsisdnSwitcherProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        type="button"
        id="msisdn-switcher"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        className={
          variant === 'catalog'
            ? 'inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-white px-3 text-xs leading-none font-semibold whitespace-nowrap text-[#991b1b] transition-colors hover:bg-[#fff5f5] disabled:opacity-60 lg:min-h-[44px] lg:px-4 lg:text-sm'
            : 'inline-flex min-h-9 items-center justify-center rounded-full border border-white/40 bg-white/15 px-3 text-xs leading-none font-medium whitespace-nowrap text-white transition-colors hover:bg-white/25 disabled:opacity-60 sm:px-4'
        }
      >
        {t('dashboard.switchNumber')}
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('dashboard.activeNumber')}
          className="absolute right-0 z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-[#E6BDB8]/50 bg-white py-1 text-[#141b2b] shadow-[0_12px_32px_-12px_rgba(20,27,43,0.35)]"
        >
          {options.map((option) => {
            const active = option.msisdn === value
            return (
              <li key={option.msisdn} role="option" aria-selected={active}>
                <button
                  type="button"
                  data-msisdn={option.msisdn}
                  onClick={() => {
                    onChange(option.msisdn)
                    setOpen(false)
                  }}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm ${
                    active ? 'bg-[#FFF6F5] font-semibold text-[#b70011]' : 'hover:bg-[#FFF6F5]'
                  }`}
                >
                  <span>{maskMsisdn(option.msisdn)}</span>
                  <span className="text-xs font-medium text-[#5c403c]">
                    {option.label} · {option.type}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
