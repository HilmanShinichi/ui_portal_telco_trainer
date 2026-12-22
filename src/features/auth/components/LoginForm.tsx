import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import eyeIcon from '@/assets/svg/icons/eye.svg'
import eyeOffIcon from '@/assets/svg/icons/eye-off.svg'
import shieldCheckTeal from '@/assets/svg/icons/shield-check-teal.svg'
import shieldOutlinePrimary from '@/assets/svg/icons/shield-outline-primary.svg'
import { Spinner } from '@/components/atoms/Spinner'
import { OtpInputGroup } from '@/components/molecules/OtpInputGroup'
import { LoginFailedModal } from '@/components/organisms/LoginFailedModal'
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

const LABEL_CLASS = 'mb-2 block text-sm leading-5 font-medium text-[#141b2b]'
const ERROR_CLASS = 'mt-1.5 text-xs leading-4 font-medium text-[#ba1a1a]'
const PRIMARY_BUTTON_CLASS =
  'flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#dc2626] text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#b70011] disabled:cursor-not-allowed disabled:opacity-60 lg:bg-[#b70011] lg:font-medium lg:hover:bg-[#dc2626]'
const SECONDARY_BUTTON_CLASS =
  'flex h-12 w-full items-center justify-center rounded-full border border-[#E6BDB8] bg-white text-sm leading-5 font-semibold text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011] active:scale-[0.98] lg:font-medium'

function fieldClass(invalid: boolean, spacing: string): string {
  return cn(
    'h-12 w-full rounded-full border bg-white text-base leading-6 text-[#141b2b] transition-colors placeholder:text-[#916f6b] focus:border-[#b70011] focus:outline-none',
    spacing,
    invalid ? 'border-[#ba1a1a]' : 'border-[#E6BDB8]',
  )
}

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
    <p role="alert" className="rounded-2xl bg-[#FFDAD6]/60 px-4 py-3 text-sm leading-5 font-medium text-[#93000a]">
      {message}
    </p>
  )
}

function PasswordLoginForm() {
  const { t } = useTranslation()
  const [login, { isLoading }] = useLoginMutation()
  const onSuccess = useLoginSuccess()
  const [showPassword, setShowPassword] = useState(false)
  const [showForgotHint, setShowForgotHint] = useState(false)
  const [failedOpen, setFailedOpen] = useState(false)
  const [failedDescription, setFailedDescription] = useState<string | null>(null)
  const restoreFocusRef = useRef(false)
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { msisdn: '081234567890', password: '' },
  })

  useEffect(() => {
    if (failedOpen || !restoreFocusRef.current) return
    restoreFocusRef.current = false
    setFocus('password')
  }, [failedOpen, setFocus])

  const closeFailed = () => setFailedOpen(false)

  const retryFailed = () => {
    restoreFocusRef.current = true
    setFailedOpen(false)
  }

  const forgotFromFailed = () => {
    setFailedOpen(false)
    setShowForgotHint(true)
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      const session = await login(values).unwrap()
      onSuccess(session)
    } catch (error) {
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? (error as { status?: unknown }).status
          : undefined
      // 401 = kredensial salah; pakai copy Stitch. Error lain (jaringan/server) pakai pesan aslinya.
      setFailedDescription(status === 401 ? null : getApiErrorMessage(error))
      setFailedOpen(true)
    }
  })

  return (
    <>
      <form className="space-y-5" onSubmit={onSubmit} noValidate>
        <div>
          <label htmlFor="login-msisdn" className={LABEL_CLASS}>
            {t('auth.login.msisdnLabel')}
          </label>
          <input
            id="login-msisdn"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="0812-3456-7890"
            aria-invalid={Boolean(errors.msisdn) || undefined}
            aria-describedby={errors.msisdn ? 'login-msisdn-error' : undefined}
            className={fieldClass(Boolean(errors.msisdn), 'px-4 lg:px-5')}
            {...register('msisdn')}
          />
          {errors.msisdn && (
            <p id="login-msisdn-error" role="alert" className={ERROR_CLASS}>
              {t(errors.msisdn.message ?? 'validation.msisdn')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="login-password" className={LABEL_CLASS}>
            {t('auth.login.passwordLabel')}
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password) || undefined}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              className={fieldClass(Boolean(errors.password), 'pr-12 pl-4 lg:pl-5')}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? t('auth.login.hidePassword') : t('auth.login.showPassword')}
              className="absolute top-1/2 right-1 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#5c403c] transition-colors hover:text-[#b70011] lg:right-2"
            >
              {showPassword ? (
                <img src={eyeOffIcon} alt="" aria-hidden="true" className="h-5 w-5" />
              ) : (
                <img src={eyeIcon} alt="" aria-hidden="true" className="h-5 w-5" />
              )}
            </button>
          </div>
          {errors.password && (
            <p id="login-password-error" role="alert" className={ERROR_CLASS}>
              {t(errors.password.message ?? 'validation.passwordMinLogin')}
            </p>
          )}
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setShowForgotHint((visible) => !visible)}
              className="inline-flex min-h-[44px] items-center text-sm leading-5 font-medium text-[#b70011] transition-colors hover:text-[#dc2626] lg:min-h-0"
            >
              {t('auth.login.forgotPassword')}
            </button>
          </div>
          {showForgotHint && (
            <p role="status" className="mt-1 text-right text-xs leading-4 text-[#5c403c]">
              {t('auth.login.demoNote')}
            </p>
          )}
        </div>

        <button type="submit" disabled={isLoading} className={PRIMARY_BUTTON_CLASS}>
          {isLoading && <Spinner className="size-4" />}
          {t('auth.login.submitPassword')}
        </button>
      </form>

      <LoginFailedModal
        open={failedOpen}
        description={failedDescription ?? undefined}
        onClose={closeFailed}
        onRetry={retryFailed}
        onForgotPassword={forgotFromFailed}
      />
    </>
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
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <div>
        <label htmlFor="login-otp-msisdn" className={LABEL_CLASS}>
          {t('auth.login.msisdnLabel')}
        </label>
        <input
          id="login-otp-msisdn"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="0812-3456-7890"
          aria-invalid={Boolean(errors.msisdn) || undefined}
          aria-describedby={errors.msisdn ? 'login-otp-msisdn-error' : undefined}
          className={fieldClass(Boolean(errors.msisdn), 'px-4 lg:px-5')}
          {...register('msisdn')}
        />
        {errors.msisdn && (
          <p id="login-otp-msisdn-error" role="alert" className={ERROR_CLASS}>
            {t(errors.msisdn.message ?? 'validation.msisdn')}
          </p>
        )}
      </div>

      <div>
        <span className={LABEL_CLASS}>{t('auth.login.otpLabel')}</span>
        <Controller
          control={control}
          name="otp"
          render={({ field }) => (
            <OtpInputGroup
              value={field.value}
              onChange={field.onChange}
              variant="login"
              invalid={Boolean(errors.otp)}
              disabled={isLoading}
            />
          )}
        />
        {errors.otp ? (
          <p role="alert" className={ERROR_CLASS}>
            {t(errors.otp.message ?? 'validation.otpSixDigits')}
          </p>
        ) : (
          <p className="mt-2 text-xs leading-4 text-[#5c403c]">{t('auth.login.otpHint')}</p>
        )}
      </div>

      {error && <ErrorBanner message={getApiErrorMessage(error)} />}

      <button type="submit" disabled={isLoading} className={PRIMARY_BUTTON_CLASS}>
        {isLoading && <Spinner className="size-4" />}
        {t('auth.login.submitOtp')}
      </button>
    </form>
  )
}

export function LoginForm() {
  const { t } = useTranslation()
  const [mode, setMode] = useState<LoginMode>('password')

  return (
    <div className="rounded-[28px] border border-[#E6BDB8]/40 bg-white p-6 shadow-[0_12px_32px_-8px_rgba(17,24,39,0.08),0_4px_12px_-4px_rgba(153,27,27,0.06)] sm:p-8 lg:p-10 lg:shadow-[0_4px_12px_-2px_rgba(20,27,43,0.05),0_16px_40px_-8px_rgba(183,0,17,0.08)]">
      {mode === 'password' ? <PasswordLoginForm /> : <OtpLoginForm />}

      <div className="mt-5 space-y-5">
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-[#E6BDB8]/60" />
          <span className="mx-3 shrink-0 text-xs leading-[18px] text-[#5c403c] lg:mx-0 lg:px-4 lg:text-sm lg:leading-5">
            {t('auth.login.divider')}
          </span>
          <div className="flex-grow border-t border-[#E6BDB8]/60" />
        </div>

        <button
          type="button"
          onClick={() => setMode((current) => (current === 'password' ? 'otp' : 'password'))}
          aria-pressed={mode === 'otp'}
          className={SECONDARY_BUTTON_CLASS}
        >
          {mode === 'password' ? t('auth.login.useOtp') : t('auth.login.usePassword')}
        </button>

        <p className="pt-1 text-center text-sm leading-5 text-[#5c403c]">
          {t('auth.noAccount')}{' '}
          <Link
            to={ROUTES.register}
            className="ml-1 inline-flex min-h-[44px] items-center px-1 align-middle text-sm leading-5 font-semibold text-[#b70011] transition-colors hover:text-[#dc2626] lg:min-h-0 lg:px-0 lg:font-medium"
          >
            {t('auth.login.registerCta')}
          </Link>
        </p>

        <div className="flex items-start justify-center gap-2.5 border-t border-[#E6BDB8]/40 pt-2 text-[#5c403c] lg:items-center lg:gap-2 lg:pt-3">
          <img
            src={shieldCheckTeal}
            alt=""
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0 lg:hidden"
          />
          <img
            src={shieldOutlinePrimary}
            alt=""
            aria-hidden="true"
            className="mt-0.5 hidden h-4 w-4 shrink-0 lg:mt-0 lg:block"
          />
          <span className="text-xs leading-[18px]">{t('auth.login.securityNote')}</span>
        </div>
      </div>
    </div>
  )
}
