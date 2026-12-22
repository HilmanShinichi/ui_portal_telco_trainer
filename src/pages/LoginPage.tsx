import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import loginHeroWave from '@/assets/svg/decorative/login-hero-wave.svg'
import loginWaveMobile from '@/assets/svg/decorative/login-wave-mobile.svg'
import loginBenefitFamily from '@/assets/svg/icons/login-benefit-family.svg'
import loginBenefitPackages from '@/assets/svg/icons/login-benefit-packages.svg'
import loginBenefitQuota from '@/assets/svg/icons/login-benefit-quota.svg'
import signalPrimary from '@/assets/svg/icons/signal-primary.svg'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { APP_NAME, ROUTES } from '@/constants/routes'
import { LoginForm } from '@/features/auth/components/LoginForm'

const LOGIN_BENEFITS: Array<{ icon: string; labelKey: string }> = [
  { icon: loginBenefitQuota, labelKey: 'auth.login.benefits.quota' },
  { icon: loginBenefitPackages, labelKey: 'auth.login.benefits.packages' },
  { icon: loginBenefitFamily, labelKey: 'auth.login.benefits.family' },
]

function MobileHeader() {
  const { t } = useTranslation()

  return (
    <header className="login-hero-gradient relative overflow-hidden px-4 pt-4 pb-20 text-white lg:hidden">
      <nav
        aria-label={t('landing.nav.ariaLabel')}
        className="mb-7 flex items-center justify-between gap-2 rounded-full bg-white/95 px-3 py-1.5 shadow-[0_4px_16px_-2px_rgba(17,24,39,0.08)]"
      >
        <Link
          to={ROUTES.landing}
          className="text-sm leading-5 font-bold tracking-tight whitespace-nowrap text-[#b70011]"
        >
          {APP_NAME}
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSwitcher variant="login" />
          <Link
            to={ROUTES.register}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#dc2626] px-3 text-xs leading-none font-medium whitespace-nowrap text-white transition-colors duration-150 hover:bg-[#b70011] active:scale-[0.98]"
          >
            {t('auth.login.registerCta')}
          </Link>
        </div>
      </nav>

      <h1 className="mb-5 text-[28px] leading-9 font-bold tracking-[-0.02em] text-white">
        {t('auth.login.title')}
      </h1>

      <div className="relative z-10 space-y-3.5">
        {LOGIN_BENEFITS.map((benefit) => (
          <div key={benefit.labelKey} className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
              <img src={benefit.icon} alt="" aria-hidden="true" className="h-5 w-5" />
            </span>
            <span className="text-sm leading-5 font-medium text-white">{t(benefit.labelKey)}</span>
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute right-0 bottom-0 left-0 w-full overflow-hidden leading-none">
        <img src={loginWaveMobile} alt="" aria-hidden="true" className="block h-10 w-full" />
      </div>
    </header>
  )
}

function DesktopHeader() {
  const { t } = useTranslation()

  return (
    <header className="sticky top-4 z-30 hidden w-full px-8 lg:block">
      <nav
        aria-label={t('landing.nav.ariaLabel')}
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border border-[#E6BDB8]/40 bg-white px-6 py-3 shadow-[0_2px_8px_-2px_rgba(20,27,43,0.05),0_10px_28px_-6px_rgba(20,27,43,0.08)]"
      >
        <Link to={ROUTES.landing} className="flex items-center gap-3 text-[#b70011] transition-opacity hover:opacity-90">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFDAD6] text-[#b70011]">
            <img src={signalPrimary} alt="" aria-hidden="true" className="h-5 w-5" />
          </span>
          <span className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b]">{APP_NAME}</span>
        </Link>

        <div className="flex items-center gap-3">
          <LanguageSwitcher variant="login" />
          <Link
            to={ROUTES.register}
            className="inline-flex h-11 items-center justify-center rounded-full bg-[#b70011] px-6 text-sm leading-5 font-medium text-white transition-colors hover:bg-[#dc2626]"
          >
            {t('auth.login.registerCta')}
          </Link>
        </div>
      </nav>
    </header>
  )
}

export default function LoginPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const messageKey = (location.state as { messageKey?: string } | null)?.messageKey

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#FFF6F5] font-sans text-[#141b2b] antialiased selection:bg-[#FFDAD6] selection:text-[#410002] lg:flex lg:min-h-dvh lg:flex-col">
      <MobileHeader />
      <DesktopHeader />

      <main className="relative z-20 -mt-10 mx-auto w-full max-w-[1440px] px-4 pb-8 lg:mt-0 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:justify-center lg:px-8 lg:py-3">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center lg:grid-cols-12">
          <section className="login-hero-gradient relative hidden min-h-[540px] flex-col justify-center overflow-hidden rounded-[32px] p-10 text-white lg:col-span-7 lg:flex lg:p-14 lg:pr-24">
            <img
              src={loginHeroWave}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-full w-32"
            />

            <div className="relative z-10 max-w-md">
              <h1 className="mb-10 text-[40px] leading-[48px] font-bold tracking-[-0.02em] text-white">
                {t('auth.login.title')}
              </h1>
              <ul className="space-y-6">
                {LOGIN_BENEFITS.map((benefit) => (
                  <li key={benefit.labelKey} className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
                      <img src={benefit.icon} alt="" aria-hidden="true" className="h-6 w-6" />
                    </span>
                    <span className="text-base leading-6 font-medium text-white">{t(benefit.labelKey)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="relative z-20 lg:col-span-5 lg:-ml-14">
            {messageKey && (
              <p
                role="status"
                className="mb-4 rounded-2xl border border-[#9CF2E8] bg-[#E6FFFB] px-4 py-3 text-sm leading-5 font-medium text-[#00504A]"
              >
                {t(messageKey)}
              </p>
            )}
            <LoginForm />
          </section>
        </div>
      </main>
    </div>
  )
}
