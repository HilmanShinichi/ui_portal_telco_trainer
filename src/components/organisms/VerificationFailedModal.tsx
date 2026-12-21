import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { maskMsisdn } from '@/utils/format'

type VerificationFailedModalProps = {
  open: boolean
  msisdn: string
  onClose: () => void
  onRetry: () => void
  onResend: () => void
}

function WarningTriangle() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" x2="12" y1="9" y2="13" />
      <line x1="12" x2="12.01" y1="17" y2="17" />
    </svg>
  )
}

function LockGlyph() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-[#b70011] lg:text-[#93000A]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  )
}

function FailedChip() {
  const { t } = useTranslation()

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDAD6] px-3 py-1.5 text-xs leading-4 text-[#93000A] lg:gap-2 lg:px-3.5 lg:font-semibold">
      <WarningTriangle />
      <span>{t('auth.verifyFailed.status')}</span>
    </span>
  )
}

export function VerificationFailedModal({
  open,
  msisdn,
  onClose,
  onRetry,
  onResend,
}: VerificationFailedModalProps) {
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
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[rgba(20,27,43,0.55)] lg:items-center lg:bg-[rgba(20,27,43,0.6)] lg:p-6">
      <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="verify-failed-title"
        className="relative z-10 max-h-[92dvh] w-full max-w-[390px] overflow-y-auto rounded-t-[32px] bg-white px-6 pt-5 pb-7 shadow-[0_-12px_32px_rgba(20,27,43,0.16)] focus:outline-none lg:max-h-[calc(100dvh-3rem)] lg:max-w-[500px] lg:rounded-[32px] lg:p-8 lg:shadow-[0_24px_48px_-12px_rgba(20,27,43,0.18),0_8px_20px_-6px_rgba(20,27,43,0.08)]"
      >
        <div
          aria-hidden="true"
          className="absolute top-3 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-[#E6BDB8]/60 lg:hidden"
        />

        <div className="mb-3 flex justify-end lg:mb-6 lg:items-center lg:justify-between lg:gap-4">
          <div className="hidden lg:block">
            <FailedChip />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="-mr-2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-sm leading-5 font-medium text-[#5c403c] transition-colors hover:bg-[#F1F3FF] hover:text-[#141b2b] lg:mr-0"
          >
            <span>{t('auth.verifyFailed.close')}</span>
            <svg
              aria-hidden="true"
              className="h-4 w-4 lg:h-[18px] lg:w-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" x2="6" y1="6" y2="18" />
              <line x1="6" x2="18" y1="6" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mb-3 lg:hidden">
          <FailedChip />
        </div>

        <h2
          id="verify-failed-title"
          className="text-[20px] leading-7 font-bold tracking-[-0.005em] text-[#141b2b] lg:mb-3 lg:text-[24px] lg:leading-8 lg:tracking-[-0.01em]"
        >
          {t('auth.verifyFailed.title')}
        </h2>

        <p className="mt-2 text-sm leading-5 text-[#5c403c] lg:mt-0 lg:mb-6">
          {t('auth.verifyFailed.description')}
        </p>

        <div className="mt-5 flex items-center justify-between rounded-[12px] border border-[#E6BDB8]/70 bg-[#F9F9FF] px-4 py-3 lg:mt-0 lg:mb-4 lg:rounded-[16px] lg:border-[#E6BDB8] lg:bg-[#FFF6F5] lg:py-3.5">
          <span className="text-sm leading-5 text-[#5c403c]">{t('auth.verifyFailed.numberLabel')}</span>
          <span className="text-base leading-6 font-semibold text-[#141b2b] tabular-nums">
            {maskMsisdn(msisdn)}
          </span>
        </div>

        <div className="mt-3 flex items-center gap-2 px-1 text-[#5c403c] lg:mt-0 lg:mb-8 lg:gap-2.5">
          <LockGlyph />
          <span className="text-xs leading-[18px]">{t('auth.verifyFailed.warning')}</span>
        </div>

        <div className="mt-6 flex flex-col gap-3 lg:mt-0 lg:flex-row">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex h-12 min-h-[48px] flex-1 items-center justify-center rounded-full bg-[#DC2626] text-sm leading-5 font-medium text-white transition-colors hover:bg-[#b70011] lg:font-semibold"
          >
            {t('auth.verifyFailed.retry')}
          </button>
          <button
            type="button"
            onClick={onResend}
            className="inline-flex h-12 min-h-[48px] flex-1 items-center justify-center rounded-full border border-[#E6BDB8] bg-white text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:bg-[#F9F9FF] lg:font-semibold lg:hover:bg-[#F1F3FF]"
          >
            {t('auth.verifyFailed.resend')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
