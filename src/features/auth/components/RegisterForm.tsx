import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { getApiErrorMessage } from '@/utils/apiError'
import { useRegisterMutation } from '../api/authApi'
import { registerSchema, type RegisterFormValues } from '../schemas/authSchema'
import { OtpVerificationPanel } from './OtpVerificationPanel'

export function RegisterForm() {
  const { t } = useTranslation()
  const [registerAccount, { isLoading, error }] = useRegisterMutation()
  const [pendingMsisdn, setPendingMsisdn] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { msisdn: '', password: '', confirmPassword: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerAccount({ msisdn: values.msisdn, password: values.password }).unwrap()
      setPendingMsisdn(values.msisdn)
      // Password tidak boleh tersisa di memori form setelah dikirim.
      reset()
    } catch {
      // Pesan error diambil dari state mutation di bawah.
    }
  })

  if (pendingMsisdn) {
    return <OtpVerificationPanel msisdn={pendingMsisdn} onBack={() => setPendingMsisdn(null)} />
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-extrabold tracking-tight text-slate-900">{t('auth.register.title')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('auth.register.subtitle')}</p>

      <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
        <FormField
          id="register-msisdn"
          label={t('auth.register.msisdnLabel')}
          error={errors.msisdn?.message}
          hint={t('auth.register.msisdnHint')}
        >
          <Input
            id="register-msisdn"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="081234567890"
            invalid={Boolean(errors.msisdn)}
            aria-describedby={errors.msisdn ? 'register-msisdn-error' : 'register-msisdn-hint'}
            {...register('msisdn')}
          />
        </FormField>

        <FormField
          id="register-password"
          label={t('auth.register.passwordLabel')}
          error={errors.password?.message}
          hint={t('auth.register.passwordHint')}
        >
          <Input
            id="register-password"
            type="password"
            autoComplete="new-password"
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'register-password-error' : 'register-password-hint'}
            {...register('password')}
          />
        </FormField>

        <FormField id="register-confirm" label={t('auth.register.confirmLabel')} error={errors.confirmPassword?.message}>
          <Input
            id="register-confirm"
            type="password"
            autoComplete="new-password"
            invalid={Boolean(errors.confirmPassword)}
            aria-describedby={errors.confirmPassword ? 'register-confirm-error' : undefined}
            {...register('confirmPassword')}
          />
        </FormField>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {getApiErrorMessage(error)}
          </p>
        )}

        <Button type="submit" loading={isLoading} className="w-full" size="lg">
          {t('auth.register.submit')}
        </Button>
      </form>
    </div>
  )
}
