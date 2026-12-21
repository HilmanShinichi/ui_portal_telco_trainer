import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Spinner } from '@/components/atoms/Spinner'
import { ROUTES } from '@/constants/routes'
import { getApiErrorMessage } from '@/utils/apiError'
import { cn } from '@/utils/cn'
import { useRegisterMutation } from '../api/authApi'
import { registerSchema, type RegisterFormValues } from '../schemas/authSchema'
import { OtpVerificationPanel } from './OtpVerificationPanel'

const PASSWORD_RULES = [
  { key: 'minLength', labelKey: 'auth.register.rules.minLength' },
  { key: 'upper', labelKey: 'auth.register.rules.upper' },
  { key: 'digit', labelKey: 'auth.register.rules.digit' },
  { key: 'symbol', labelKey: 'auth.register.rules.symbol' },
] as const

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function CircleIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="9" />
    </svg>
  )
}

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <path d="M2 2l20 20" />
    </svg>
  )
}

export function RegisterForm() {
  const { t } = useTranslation()
  const [registerAccount, { isLoading, error }] = useRegisterMutation()
  const [pendingMsisdn, setPendingMsisdn] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { msisdn: '', password: '', terms: false },
  })

  const msisdnValue = useWatch({ control, name: 'msisdn' }) ?? ''
  const passwordValue = useWatch({ control, name: 'password' }) ?? ''

  const msisdnValid = /^08\d{8,12}$/.test(msisdnValue)
  const passwordRules = {
    minLength: passwordValue.length >= 8,
    upper: /[A-Z]/.test(passwordValue),
    digit: /[0-9]/.test(passwordValue),
    symbol: /[^A-Za-z0-9]/.test(passwordValue),
  }
  const passwordMissingKey = !passwordValue
    ? null
    : !passwordRules.minLength
      ? 'auth.register.passwordMissing.min'
      : !passwordRules.upper
        ? 'auth.register.passwordMissing.upper'
        : !passwordRules.digit
          ? 'auth.register.passwordMissing.digit'
          : !passwordRules.symbol
            ? 'auth.register.passwordMissing.symbol'
            : null
  const passwordInvalid = Boolean(errors.password) || Boolean(passwordMissingKey)
  const passwordErrorText = passwordMissingKey
    ? t(passwordMissingKey)
    : errors.password
      ? t(errors.password.message ?? 'validation.passwordMin')
      : null

  const onSubmit = handleSubmit(async (values) => {
    try {
      await registerAccount({ msisdn: values.msisdn, password: values.password }).unwrap()
      setPendingMsisdn(values.msisdn)
      setShowPassword(false)
      // Password tidak boleh tersisa di memori form setelah dikirim.
      reset({ msisdn: values.msisdn, password: '', terms: values.terms })
    } catch {
      // Pesan error diambil dari state mutation di bawah.
    }
  })

  return (
    <div className="lg:rounded-[28px] lg:border lg:border-[#E6BDB8] lg:bg-white lg:p-4 lg:shadow-[0_20px_45px_-12px_rgba(20,27,43,0.08),0_4px_16px_-4px_rgba(20,27,43,0.04)] xl:p-5">
      <form
        className="space-y-5 rounded-[28px] border border-[#E6BDB8]/60 bg-white p-6 shadow-[0_1px_2px_rgba(20,27,43,0.05)] lg:space-y-3 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none"
        onSubmit={onSubmit}
        noValidate
      >
        <div>
          <label htmlFor="register-msisdn" className="mb-1.5 block text-sm leading-5 font-medium text-[#141b2b]">
            {t('auth.register.msisdnLabel')}
          </label>
          <input
            id="register-msisdn"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            placeholder="0812-3456-7890"
            aria-invalid={Boolean(errors.msisdn) || undefined}
            aria-describedby={
              errors.msisdn
                ? 'register-msisdn-error'
                : msisdnValid
                  ? 'register-msisdn-valid'
                  : 'register-msisdn-hint'
            }
            className={cn(
              'h-12 w-full rounded-full border bg-white px-5 text-base leading-6 text-[#141b2b] transition-colors placeholder:text-[#916f6b] focus:border-[#b70011] focus:outline-none lg:h-11',
              errors.msisdn ? 'border-[#ba1a1a]' : 'border-[#E6BDB8]',
            )}
            {...register('msisdn')}
          />
          {errors.msisdn ? (
            <p id="register-msisdn-error" role="alert" className="mt-2 text-xs leading-4 font-medium text-[#ba1a1a] lg:mt-1.5">
              {t(errors.msisdn.message ?? 'validation.msisdn')}
            </p>
          ) : msisdnValid ? (
            <p
              id="register-msisdn-valid"
              className="mt-2 flex items-center gap-1.5 text-xs leading-4 font-medium text-[#00655e] lg:mt-1.5"
            >
              <CheckIcon className="h-4 w-4 shrink-0" />
              <span>{t('auth.register.msisdnValid')}</span>
            </p>
          ) : (
            <p id="register-msisdn-hint" className="mt-2 text-xs leading-4 text-[#5c403c] lg:mt-1.5">
              {t('auth.register.msisdnHint')}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-sm leading-5 font-medium text-[#141b2b]">
            {t('auth.register.passwordLabel')}
          </label>
          <div className="relative">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              aria-invalid={passwordInvalid || undefined}
              aria-describedby={passwordErrorText ? 'register-password-error' : 'register-password-rules'}
              className={cn(
                'h-12 w-full rounded-full border bg-white pr-12 pl-5 text-base leading-6 text-[#141b2b] transition-colors focus:border-[#b70011] focus:outline-none lg:h-11',
                passwordInvalid ? 'border-[#ba1a1a]' : 'border-[#E6BDB8]',
              )}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? t('auth.register.hidePassword') : t('auth.register.showPassword')}
              className="absolute top-1/2 right-1.5 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-[#5c403c] transition-colors hover:text-[#141b2b]"
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <ul id="register-password-rules" className="mt-3 space-y-2 lg:mt-2 lg:space-y-1">
            {PASSWORD_RULES.map((rule) => {
              const met = passwordRules[rule.key]
              return (
                <li
                  key={rule.key}
                  className={cn(
                    'flex items-center gap-2 text-xs leading-[18px] lg:text-[13px] lg:leading-[18px]',
                    met ? 'text-[#00655e]' : 'text-[#5c403c]',
                  )}
                >
                  {met ? (
                    <CheckIcon className="h-4 w-4 shrink-0" />
                  ) : (
                    <CircleIcon className="h-4 w-4 shrink-0" />
                  )}
                  <span>{t(rule.labelKey)}</span>
                </li>
              )
            })}
          </ul>
          {passwordErrorText && (
            <p
              id="register-password-error"
              role="alert"
              className="mt-2 text-xs leading-4 font-medium text-[#ba1a1a] lg:mt-1.5"
            >
              {passwordErrorText}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="register-terms"
            className="flex min-h-[44px] cursor-pointer items-start gap-3 py-1 text-sm leading-5 text-[#141b2b] lg:min-h-0 lg:py-0"
          >
            <input
              id="register-terms"
              type="checkbox"
              aria-invalid={Boolean(errors.terms) || undefined}
              aria-describedby={errors.terms ? 'register-terms-error' : undefined}
              className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded border-[#916f6b] accent-[#b70011] focus:ring-[#b70011] lg:h-5 lg:w-5"
              {...register('terms')}
            />
            <span>{t('auth.register.terms')}</span>
          </label>
          {errors.terms && (
            <p id="register-terms-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#ba1a1a]">
              {t(errors.terms.message ?? 'validation.termsRequired')}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-2xl bg-[#FFDAD6]/60 px-4 py-3 text-sm leading-5 font-medium text-[#93000a]">
            {getApiErrorMessage(error)}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#b70011] text-sm leading-5 font-medium text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-60 lg:h-11"
        >
          {isLoading && <Spinner className="size-4" />}
          {t('auth.register.submit')}
        </button>

        <p className="text-center text-sm leading-5 text-[#5c403c]">
          {t('auth.haveAccount')}{' '}
          <Link to={ROUTES.login} className="font-medium text-[#b70011] hover:underline">
            {t('auth.register.loginCta')}
          </Link>
        </p>
      </form>

      <div className="mt-8 px-2 lg:mt-4 lg:border-t lg:border-[#E6BDB8] lg:px-0 lg:pt-4 lg:text-center">
        <OtpVerificationPanel
          key={pendingMsisdn ?? 'inactive'}
          msisdn={pendingMsisdn}
          active={pendingMsisdn !== null}
        />
      </div>
    </div>
  )
}
