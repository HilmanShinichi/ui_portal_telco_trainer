import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Trans, useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/Button'
import { FormField } from '@/components/molecules/FormField'
import { OtpInputGroup } from '@/components/molecules/OtpInputGroup'
import { ROUTES } from '@/constants/routes'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatMsisdn } from '@/utils/format'
import { useRequestOtpMutation, useVerifyOtpMutation } from '../api/authApi'
import { otpSchema, type OtpFormValues } from '../schemas/authSchema'

type OtpVerificationPanelProps = {
  msisdn: string
  onBack: () => void
}

export function OtpVerificationPanel({ msisdn, onBack }: OtpVerificationPanelProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [verifyOtp, { isLoading, error }] = useVerifyOtpMutation()
  const [requestOtp, { isLoading: isResending, isSuccess: isResent }] = useRequestOtpMutation()
  const [seconds, setSeconds] = useState(60)

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  })

  useEffect(() => {
    const timer = window.setInterval(() => setSeconds((value) => (value > 0 ? value - 1 : 0)), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const onSubmit = handleSubmit(async (values) => {
    try {
      await verifyOtp({ msisdn, otp: values.otp }).unwrap()
      navigate(ROUTES.login, { state: { messageKey: 'auth.verifySuccessRedirect' } })
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  const handleResend = async () => {
    try {
      await requestOtp({ msisdn }).unwrap()
      setSeconds(60)
    } catch {
      // Pesan error resend diabaikan; pengguna tetap bisa mencoba lagi.
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-extrabold tracking-tight text-slate-900">{t('auth.otpPanel.title')}</h1>
      <p className="mt-1 text-sm text-slate-600">
        <Trans
          i18nKey="auth.otpPanel.sentTo"
          values={{ msisdn: formatMsisdn(msisdn) }}
          components={{ strong: <strong className="font-mono" /> }}
        />
      </p>

      <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
        <FormField
          id="otp-code"
          label={t('auth.otpPanel.otpLabel')}
          error={errors.otp?.message}
          hint={t('auth.otpPanel.otpHint')}
        >
          <Controller
            control={control}
            name="otp"
            render={({ field }) => (
              <OtpInputGroup value={field.value} onChange={field.onChange} invalid={Boolean(errors.otp)} disabled={isLoading} />
            )}
          />
        </FormField>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {getApiErrorMessage(error)}
          </p>
        )}
        {isResent && (
          <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            {t('auth.otpPanel.resent')}
          </p>
        )}

        <Button type="submit" loading={isLoading} className="w-full" size="lg">
          {t('auth.otpPanel.verifyButton')}
        </Button>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <button type="button" onClick={onBack} className="font-semibold text-slate-600 hover:text-slate-900">
            {t('auth.otpPanel.changeNumber')}
          </button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleResend}
            loading={isResending}
            disabled={seconds > 0}
          >
            {seconds > 0 ? t('auth.otpPanel.resendIn', { seconds }) : t('auth.otpPanel.resend')}
          </Button>
        </div>
      </form>
    </div>
  )
}
