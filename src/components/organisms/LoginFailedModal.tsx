import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import closeIcon from '@/assets/svg/icons/close.svg'
import warningTriangleDanger from '@/assets/svg/icons/warning-triangle-danger.svg'
import warningTriangleLogin from '@/assets/svg/icons/warning-triangle-login.svg'

type LoginFailedModalProps = {
  open: boolean
  /** Override deskripsi bawaan Stitch untuk error non-kredensial (mis. gangguan jaringan). */
  description?: string
  onClose: () => void
  onRetry: () => void
  onForgotPassword: () => void
}

function FailedChip() {
  const { t } = useTranslation()

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFDAD6] px-3 py-1 text-xs leading-4 font-semibold text-[#93000A] lg:gap-2 lg:bg-[#FEF2F2] lg:px-3 lg:py-1.5 lg:text-sm lg:leading-5 lg:text-[#B91C1C]">
      <img src={warningTriangleDanger} alt="" aria-hidden="true" className="h-4 w-4 shrink-0 lg:hidden" />
      <img
        src={warningTriangleLogin}
        alt=""
        aria-hidden="true"
        className="hidden h-4 w-4 shrink-0 lg:block"
      />
      <span>{t('auth.loginFailed.status')}</span>
    </span>
  )
}

export function LoginFailedModal({
  open,
  description,
  onClose,
  onRetry,
  onForgotPassword,
}: LoginFailedModalProps) {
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
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[rgba(15,23,42,0.5)] backdrop-blur-[1px] lg:items-center lg:p-6">
      <div className="absolute inset-0" aria-hidden="true" onClick={onClose} />

      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-failed-title"
        className="relative z-10 max-h-[92dvh] w-full max-w-[390px] overflow-y-auto rounded-t-3xl bg-white px-6 pt-3 pb-8 shadow-[0_-12px_32px_rgba(20,27,43,0.16)] focus:outline-none lg:max-h-[calc(100dvh-3rem)] lg:max-w-md lg:rounded-3xl lg:p-8 lg:shadow-2xl"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-5 h-1 w-10 rounded-full bg-[#E6BDB8]/60 lg:hidden"
        />

        <div className="mb-4 flex items-center justify-between gap-4 lg:mb-5">
          <FailedChip />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm leading-5 font-medium text-[#5c403c] transition-colors hover:text-[#141b2b] lg:gap-1.5 lg:text-slate-600 lg:hover:text-slate-900"
          >
            <span>{t('auth.loginFailed.close')}</span>
            <img src={closeIcon} alt="" aria-hidden="true" className="h-4 w-4 shrink-0" />
          </button>
        </div>

        <h2
          id="login-failed-title"
          className="mb-2 text-[20px] leading-7 font-bold text-[#141b2b] lg:mb-3 lg:text-2xl lg:leading-8 lg:tracking-[-0.01em] lg:text-slate-900"
        >
          {t('auth.loginFailed.title')}
        </h2>

        <p className="mb-6 text-sm leading-5 text-[#5c403c] lg:mb-7 lg:text-base lg:leading-relaxed lg:text-slate-600">
          {description ?? t('auth.loginFailed.description')}
        </p>

        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2">
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#DC2626] px-5 py-2.5 text-sm leading-5 font-semibold text-white transition-colors duration-150 hover:bg-[#B70011] lg:min-h-[44px] lg:hover:bg-[#B91C1C]"
          >
            {t('auth.loginFailed.retry')}
          </button>
          <button
            type="button"
            onClick={onForgotPassword}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-full border border-[#E6BDB8] bg-white px-5 py-2.5 text-sm leading-5 font-semibold text-[#141b2b] transition-colors duration-150 hover:border-[#B70011] hover:text-[#B70011] lg:min-h-[44px] lg:border-slate-300 lg:text-slate-800 lg:hover:border-slate-300 lg:hover:bg-slate-50 lg:hover:text-slate-800"
          >
            {t('auth.loginFailed.forgotPassword')}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
