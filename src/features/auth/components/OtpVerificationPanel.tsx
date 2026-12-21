import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Trans, useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Spinner } from '@/components/atoms/Spinner'
import { OtpInputGroup } from '@/components/molecules/OtpInputGroup'
import { RegisterSuccessModal } from '@/components/organisms/RegisterSuccessModal'
import { VerificationFailedModal } from '@/components/organisms/VerificationFailedModal'
import { ROUTES } from '@/constants/routes'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatMsisdn } from '@/utils/format'
import { useRequestOtpMutation, useVerifyOtpMutation } from '../api/authApi'
import { otpSchema, type OtpFormValues } from '../schemas/authSchema'

type OtpVerificationPanelProps = {
  msisdn: string | null
  active: boolean
}

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function OtpVerificationPanel({ msisdn, active }: OtpVerificationPanelProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [verifyOtp, { isLoading }] = useVerifyOtpMutation()
  const [requestOtp, { isLoading: isResending, isSuccess: isResent, error: resendError }] =
    useRequestOtpMutation()
  const [seconds, setSeconds] = useState(60)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showFailed, setShowFailed] = useState(false)

  const closeSuccess = useCallback(() => setShowSuccess(false), [])
  const continueToLogin = useCallback(() => {
    setShowSuccess(false)
    navigate(ROUTES.login, { state: { messageKey: 'auth.verifySuccessRedirect' } })
  }, [navigate])
  const closeFailed = useCallback(() => setShowFailed(false), [])

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  })

  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(() => setSeconds((value) => (value > 0 ? value - 1 : 0)), 1000)
    return () => window.clearInterval(timer)
  }, [active])

  const onSubmit = handleSubmit(async (values) => {
    if (!msisdn) return
    try {
      await verifyOtp({ msisdn, otp: values.otp }).unwrap()
      setShowSuccess(true)
    } catch {
      setShowFailed(true)
    }
  })

  const handleResend = useCallback(async () => {
    if (!msisdn) return
    try {
      await requestOtp({ msisdn }).unwrap()
      setSeconds(60)
    } catch {
      // Error resend ditampilkan lewat state mutation.
    }
  }, [msisdn, requestOtp])

  const retryVerification = useCallback(() => {
    setShowFailed(false)
    reset({ otp: '' })
  }, [reset])

  const resendFromModal = useCallback(() => {
    setShowFailed(false)
    reset({ otp: '' })
    void handleResend()
  }, [reset, handleResend])

  const countdown = formatCountdown(seconds)

  return (
    <>
      <section aria-labelledby="otp-verification-title">
        <h2
          id="otp-verification-title"
          className="text-[20px] leading-7 font-semibold tracking-[-0.005em] text-[#141b2b] lg:text-[24px] lg:leading-8 lg:tracking-[-0.01em]"
        >
          {t('auth.otpPanel.title')}
        </h2>

        {active && msisdn ? (
          <p className="mt-2 text-sm leading-5 text-[#5c403c] lg:hidden">
            <Trans
              i18nKey="auth.otpPanel.sentTo"
              values={{ msisdn: formatMsisdn(msisdn) }}
              components={{ strong: <strong className="font-semibold text-[#141b2b]" /> }}
            />
          </p>
        ) : (
          <p className="mt-2 text-sm leading-5 text-[#5c403c] lg:hidden">{t('auth.otpPanel.inactiveHint')}</p>
        )}

        <form className="mt-6 lg:mt-4" onSubmit={onSubmit} noValidate>
          <Controller
            control={control}
            name="otp"
            render={({ field }) => (
              <OtpInputGroup
                value={field.value}
                onChange={field.onChange}
                variant="register"
                disabled={!active || isLoading}
                invalid={Boolean(errors.otp)}
              />
            )}
          />
          {errors.otp && (
            <p role="alert" className="mt-2 text-xs leading-4 font-medium text-[#ba1a1a]">
              {t(errors.otp.message ?? 'validation.otpSixDigits')}
            </p>
          )}

          <div className="mt-4 space-y-1 lg:mt-2 lg:space-y-0.5">
            {active ? (
              seconds > 0 ? (
                <p className="text-sm leading-5 text-[#5c403c] tabular-nums">
                  {t('auth.otpPanel.resendIn', { time: countdown })}
                </p>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleResend()}
                  disabled={isResending}
                  className="inline-flex items-center gap-2 text-sm leading-5 font-medium text-[#b70011] hover:underline disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResending && <Spinner className="size-4" />}
                  {isResending ? t('auth.otpPanel.resending') : t('auth.otpPanel.resend')}
                </button>
              )
            ) : null}
            <p className="text-xs leading-[18px] text-[#5c403c]">{t('auth.otpPanel.notStored')}</p>
          </div>

          {resendError && (
            <p role="alert" className="mt-4 rounded-2xl bg-[#FFDAD6]/60 px-4 py-3 text-left text-sm leading-5 font-medium text-[#93000a]">
              {getApiErrorMessage(resendError)}
            </p>
          )}
          {isResent && (
            <p role="status" className="mt-4 rounded-2xl bg-[#9CF2E8]/40 px-4 py-3 text-left text-sm leading-5 font-medium text-[#00504A]">
              {t('auth.otpPanel.resent')}
            </p>
          )}

          <button
            type="submit"
            disabled={!active || isLoading}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#b70011] text-sm leading-5 font-medium text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-60 lg:mt-3 lg:h-11"
          >
            {isLoading && <Spinner className="size-4" />}
            {t('auth.otpPanel.verifyButton')}
          </button>
        </form>
      </section>

      <RegisterSuccessModal
        open={showSuccess}
        msisdn={msisdn ?? ''}
        onClose={closeSuccess}
        onContinue={continueToLogin}
      />
      <VerificationFailedModal
        open={showFailed}
        msisdn={msisdn ?? ''}
        onClose={closeFailed}
        onRetry={retryVerification}
        onResend={resendFromModal}
      />
    </>
  )
}
