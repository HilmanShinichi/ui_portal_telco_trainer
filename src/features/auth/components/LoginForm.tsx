import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { OtpInputGroup } from '@/components/molecules/OtpInputGroup'
import { useAppDispatch } from '@/app/hooks'
import { ROUTES } from '@/constants/routes'
import { getApiErrorMessage } from '@/utils/apiError'
import { cn } from '@/utils/cn'
import { useLoginMutation, type LoginResponse } from '../api/authApi'
import {
  loginOtpSchema,
  loginSchema,
  type LoginFormValues,
  type LoginOtpFormValues,
} from '../schemas/authSchema'
import { setSession } from '../slices/authSlice'

type LoginMode = 'password' | 'otp'

function useLoginSuccess() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname

  return (session: LoginResponse) => {
    dispatch(setSession(session))
    navigate(from ?? ROUTES.dashboard, { replace: true })
  }
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
      {message}
    </p>
  )
}

function PasswordLoginForm() {
  const { t } = useTranslation()
  const [login, { isLoading, error }] = useLoginMutation()
  const onSuccess = useLoginSuccess()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { msisdn: '081234567890', password: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login(values).unwrap()
      onSuccess(session)
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <FormField id="login-msisdn" label={t('auth.login.msisdnLabel')} error={errors.msisdn?.message}>
        <Input
          id="login-msisdn"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="081234567890"
          invalid={Boolean(errors.msisdn)}
          aria-describedby={errors.msisdn ? 'login-msisdn-error' : undefined}
          {...register('msisdn')}
        />
      </FormField>

      <FormField id="login-password" label={t('auth.login.passwordLabel')} error={errors.password?.message}>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'login-password-error' : undefined}
          {...register('password')}
        />
      </FormField>

      {error && <ErrorBanner message={getApiErrorMessage(error)} />}

      <Button type="submit" loading={isLoading} className="w-full" size="lg">
        {t('auth.login.submitPassword')}
      </Button>
    </form>
  )
}

function OtpLoginForm() {
  const { t } = useTranslation()
  const [login, { isLoading, error }] = useLoginMutation()
  const onSuccess = useLoginSuccess()
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginOtpFormValues>({
    resolver: zodResolver(loginOtpSchema),
    defaultValues: { msisdn: '081234567890', otp: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login(values).unwrap()
      onSuccess(session)
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <FormField id="login-otp-msisdn" label={t('auth.login.msisdnLabel')} error={errors.msisdn?.message}>
        <Input
          id="login-otp-msisdn"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          invalid={Boolean(errors.msisdn)}
          aria-describedby={errors.msisdn ? 'login-otp-msisdn-error' : undefined}
          {...register('msisdn')}
        />
      </FormField>

      <FormField
        id="login-otp"
        label={t('auth.login.otpLabel')}
        error={errors.otp?.message}
        hint={t('auth.login.otpHint')}
      >
        <Controller
          control={control}
          name="otp"
          render={({ field }) => (
            <OtpInputGroup value={field.value} onChange={field.onChange} invalid={Boolean(errors.otp)} disabled={isLoading} />
          )}
        />
      </FormField>

      {error && <ErrorBanner message={getApiErrorMessage(error)} />}

      <Button type="submit" loading={isLoading} className="w-full" size="lg">
        {t('auth.login.submitOtp')}
      </Button>
    </form>
  )
}

export function LoginForm() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<LoginMode>('password')

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-extrabold tracking-tight text-slate-900">{t('auth.login.title')}</h1>
      <p className="mt-1 text-sm text-slate-600">{t('auth.login.subtitle')}</p>

      <div role="group" aria-label={t('auth.login.methodAria')} className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {(
          [
            { id: 'password', labelKey: 'auth.login.modePassword' },
            { id: 'otp', labelKey: 'auth.login.modeOtp' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            aria-pressed={mode === item.id}
            className={cn(
              'min-h-10 rounded-lg text-sm font-semibold transition-colors',
              mode === item.id ? 'bg-sky-700 text-white shadow-sm' : 'text-slate-600 hover:bg-white',
            )}
          >
            {t(item.labelKey)}
          </button>
        ))}
      </div>

      <div className="mt-5">{mode === 'password' ? <PasswordLoginForm /> : <OtpLoginForm />}</div>

      <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">{t('auth.login.demoNote')}</p>
    </div>
  )
}
