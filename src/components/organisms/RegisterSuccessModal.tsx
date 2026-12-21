import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

type RegisterSuccessModalProps = {
  open: boolean
  msisdn: string
  onClose: () => void
  onContinue: () => void
}

function maskMsisdn(msisdn: string): string {
  const digits = msisdn.replace(/\D/g, '')
  if (digits.length < 8) return msisdn
  return `${digits.slice(0, 4)}••••${digits.slice(-4)}`
}

function CheckGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function SuccessAvatar() {
  return (
    <div className="relative mb-4 inline-flex h-20 w-20 items-center justify-center rounded-full border border-[#E6BDB8]/40 bg-[#FFF6F5] lg:mb-5 lg:h-24 lg:w-24 lg:border-[#E6BDB8]/50">
      <svg
        aria-hidden="true"
        className="h-20 w-20 lg:h-[88px] lg:w-[88px]"
        viewBox="0 0 88 88"
        fill="none"
      >
        <circle cx="44" cy="44" fill="#FFF5F5" r="44" />
        <path
          d="M18 82C18 67.6406 29.6406 56 44 56C58.3594 56 70 67.6406 70 82V88H18V82Z"
          fill="#DC2626"
        />
        <rect fill="#F3C6A5" height="12" rx="6" width="12" x="38" y="48" />
        <circle cx="44" cy="36" fill="#F7D3B5" r="15" />
        <path
          d="M29 34C29 24.6112 35.7157 18 44 18C52.2843 18 59 24.6112 59 34C59 35.5 58.6 36.8 58 37.5C57 31.5 52 27.5 44 27.5C36 27.5 31 31.5 30 37.5C29.4 36.8 29 35.5 29 34Z"
          fill="#1F2937"
        />
        <circle cx="39" cy="36" fill="#111827" r="1.6" />
        <circle cx="49" cy="36" fill="#111827" r="1.6" />
        <path
          d="M40.5 42C41.5 43.5 43 44 44 44C45 44 46.5 43.5 47.5 42"
          stroke="#9A3412"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
      <span className="absolute -right-0.5 -bottom-0.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#00655e] text-white lg:h-8 lg:w-8">
        <CheckGlyph className="h-4 w-4" />
      </span>
    </div>
  )
}

function SummaryRow({ label, value, last = false }: { label: string; value: ReactNode; last?: boolean }) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-2 lg:px-5 lg:py-3.5',
        !last && 'lg:border-b lg:border-[#E6BDB8]/40',
      )}
    >
      <span className="text-sm leading-5 text-[#5c403c]">{label}</span>
      {value}
    </div>
  )
}

export function RegisterSuccessModal({ open, msisdn, onClose, onContinue }: RegisterSuccessModalProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    dialogRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[rgba(20,27,43,0.6)] lg:items-center lg:bg-[rgba(17,24,39,0.55)] lg:p-6">
      <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-success-title"
        className="relative z-10 max-h-[92dvh] w-full max-w-[390px] overflow-y-auto rounded-t-[32px] bg-white px-6 pt-5 pb-8 shadow-[0_-12px_40px_-12px_rgba(20,27,43,0.18)] focus:outline-none lg:max-h-[calc(100dvh-3rem)] lg:max-w-md lg:rounded-[32px] lg:border lg:border-[#E6BDB8]/40 lg:p-8 lg:shadow-[0_20px_40px_-12px_rgba(20,27,43,0.18),0_4px_12px_-2px_rgba(20,27,43,0.08)] xl:p-10"
      >
        <div className="flex justify-end lg:-mt-2 lg:-mr-2 lg:mb-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full px-3 text-sm leading-5 font-medium text-[#5c403c] transition-colors hover:bg-[#F1F3FF] hover:text-[#141b2b] lg:px-3.5 lg:hover:bg-[#FFF6F5]"
          >
            <span>{t('auth.registerSuccess.close')}</span>
            <svg
              aria-hidden="true"
              className="h-[18px] w-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" x2="6" y1="6" y2="18" />
              <line x1="6" x2="18" y1="6" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mt-1 flex flex-col items-center text-center lg:mt-0">
          <SuccessAvatar />

          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#9CF2E8] px-3 py-1.5 text-xs leading-4 font-semibold text-[#00655e] lg:mb-4 lg:bg-[#9CF2E8]/40 lg:px-3.5 lg:font-medium">
            <CheckGlyph className="h-3.5 w-3.5" />
            <span>{t('auth.registerSuccess.status')}</span>
          </div>

          <h2
            id="register-success-title"
            className="mt-3 text-[24px] leading-8 font-bold tracking-[-0.01em] text-[#141b2b] lg:mt-0 lg:mb-6"
          >
            {t('auth.registerSuccess.title')}
          </h2>
        </div>

        <div className="mt-5 w-full space-y-3.5 rounded-[20px] bg-[#F1F3FF] p-4 lg:mt-0 lg:mb-8 lg:space-y-0 lg:rounded-[16px] lg:border lg:border-[#E6BDB8]/40 lg:bg-[#FFF6F5] lg:p-0">
          <SummaryRow
            label={t('auth.registerSuccess.numberLabel')}
            value={
              <span className="text-sm leading-5 font-semibold text-[#141b2b] tabular-nums lg:text-base lg:leading-6">
                {maskMsisdn(msisdn)}
              </span>
            }
          />
          <div className="h-px bg-[#E6BDB8]/40 lg:hidden" aria-hidden="true" />
          <SummaryRow
            label={t('auth.registerSuccess.statusLabel')}
            value={
              <span className="inline-flex items-center gap-1 rounded-full bg-[#9CF2E8] px-2.5 py-0.5 text-xs leading-4 font-semibold text-[#00655e] lg:bg-[#9CF2E8]/40 lg:font-medium">
                <CheckGlyph className="h-3.5 w-3.5 lg:hidden" />
                {t('auth.registerSuccess.statusValue')}
              </span>
            }
          />
          <div className="h-px bg-[#E6BDB8]/40 lg:hidden" aria-hidden="true" />
          <SummaryRow
            label={t('auth.registerSuccess.nextStepLabel')}
            value={
              <span className="text-sm leading-5 font-semibold text-[#141b2b] lg:text-base lg:leading-6">
                {t('auth.registerSuccess.nextStepValue')}
              </span>
            }
            last
          />
        </div>

        <div className="mt-6 flex w-full flex-col gap-3 lg:mt-0">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-[#b70011] text-sm leading-5 font-semibold text-white transition-all duration-150 hover:bg-[#dc2626] active:scale-[0.98] lg:bg-[#dc2626] lg:font-medium lg:hover:bg-[#b70011]"
          >
            {t('auth.registerSuccess.continueLogin')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-12 w-full items-center justify-center rounded-full border border-[#E6BDB8] bg-white text-sm leading-5 font-semibold text-[#141b2b] transition-all duration-150 hover:bg-[#F1F3FF] active:scale-[0.98] lg:font-medium lg:hover:bg-[#FFF6F5]"
          >
            {t('auth.registerSuccess.later')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
