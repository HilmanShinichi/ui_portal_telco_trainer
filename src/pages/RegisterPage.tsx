import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import registerHeroWave from '@/assets/svg/decorative/register-hero-wave.svg'
import registerWaveMobile from '@/assets/svg/decorative/register-wave-mobile.svg'
import registerBenefitFamily from '@/assets/svg/icons/register-benefit-family.svg'
import registerBenefitPackages from '@/assets/svg/icons/register-benefit-packages.svg'
import registerBenefitQuota from '@/assets/svg/icons/register-benefit-quota.svg'
import registerMobileBenefitFamily from '@/assets/svg/icons/register-mobile-benefit-family.svg'
import registerMobileBenefitPackages from '@/assets/svg/icons/register-mobile-benefit-packages.svg'
import registerMobileBenefitQuota from '@/assets/svg/icons/register-mobile-benefit-quota.svg'
import signalWhite from '@/assets/svg/icons/signal-white.svg'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { APP_NAME, ROUTES } from '@/constants/routes'
import { RegisterForm } from '@/features/auth/components/RegisterForm'

const BENEFITS: Array<{ desktopIcon: string; mobileIcon: string; labelKey: string }> = [
  {
    desktopIcon: registerBenefitQuota,
    mobileIcon: registerMobileBenefitQuota,
    labelKey: 'auth.register.benefits.quota',
  },
  {
    desktopIcon: registerBenefitPackages,
    mobileIcon: registerMobileBenefitPackages,
    labelKey: 'auth.register.benefits.packages',
  },
  {
    desktopIcon: registerBenefitFamily,
    mobileIcon: registerMobileBenefitFamily,
    labelKey: 'auth.register.benefits.family',
  },
]

function MobileHeader() {
  const { t } = useTranslation()

  return (
    <header className="register-hero-gradient relative overflow-hidden px-4 pt-4 pb-20 text-white lg:hidden">
      <nav
        aria-label={t('landing.nav.ariaLabel')}
        className="mb-6 flex items-center justify-between gap-2 rounded-full border border-[#E6BDB8]/40 bg-white/95 px-3 py-2 text-[#141b2b] shadow-sm"
      >
        <Link
          to={ROUTES.landing}
          className="text-xs leading-4 font-bold tracking-tight whitespace-nowrap text-[#b70011] min-[380px]:text-sm"
        >
          {APP_NAME}
        </Link>
        <div className="flex shrink-0 items-center gap-1.5">
          <LanguageSwitcher variant="auth" />
          <Link
            to={ROUTES.login}
            className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#b70011] px-3 text-xs leading-none font-medium whitespace-nowrap text-white transition-colors hover:bg-[#dc2626]"
          >
            {t('landing.login')}
          </Link>
        </div>
      </nav>

      <div className="px-1">
        <h1 className="mb-5 text-[28px] leading-9 font-bold tracking-[-0.02em] text-white">
          {t('auth.register.title')}
        </h1>
        <ul className="space-y-3">
          {BENEFITS.map((benefit) => (
            <li key={benefit.labelKey} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">
                <img src={benefit.mobileIcon} alt="" aria-hidden="true" className="h-4 w-4" />
              </span>
              <span className="text-sm leading-5 text-white">{t(benefit.labelKey)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pointer-events-none absolute right-0 bottom-0 left-0 w-full overflow-hidden leading-none">
        <img src={registerWaveMobile} alt="" aria-hidden="true" className="h-10 w-full" />
      </div>
    </header>
  )
}

function DesktopHeader() {
  const { t } = useTranslation()

  return (
    <header className="sticky top-4 z-50 hidden w-full px-8 lg:block">
      <nav
        aria-label={t('landing.nav.ariaLabel')}
        className="mx-auto flex max-w-7xl items-center justify-between rounded-full border border-[#E6BDB8] bg-white px-6 py-3 shadow-[0_8px_28px_-6px_rgba(20,27,43,0.07)] lg:py-2"
      >
        <Link to={ROUTES.landing} className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#b70011] text-white">
            <img src={signalWhite} alt="" aria-hidden="true" className="h-5 w-5" />
          </span>
          <span className="text-[20px] leading-7 font-semibold text-[#b70011]">{APP_NAME}</span>
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSwitcher variant="auth" />
          <Link
            to={ROUTES.login}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#E6BDB8] bg-white px-6 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011]"
          >
            {t('landing.login')}
          </Link>
        </div>
      </nav>
    </header>
  )
}

export default function RegisterPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const messageKey = (location.state as { messageKey?: string } | null)?.messageKey

  return (
    <div className="register-canvas-gradient min-h-dvh overflow-x-hidden font-sans text-[#141b2b] antialiased selection:bg-[#FFDAD6] selection:text-[#410002] lg:flex lg:min-h-dvh lg:flex-col">
      <MobileHeader />
      <DesktopHeader />

      <main className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:justify-center lg:px-8 lg:py-2">
        <section className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-0">
          <div className="register-hero-gradient relative hidden min-h-[560px] flex-col justify-center overflow-hidden rounded-[28px] p-10 text-white lg:col-span-6 lg:flex lg:p-14 lg:pr-24">
            <img
              src={registerHeroWave}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-full w-24"
            />

            <div className="relative z-10 max-w-lg">
              <h1 className="mb-10 text-[40px] leading-[48px] font-bold tracking-[-0.02em] text-white">
                {t('auth.register.title')}
              </h1>
              <div className="space-y-6">
                {BENEFITS.map((benefit) => (
                  <div key={benefit.labelKey} className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white">
                      <img src={benefit.desktopIcon} alt="" aria-hidden="true" className="h-[22px] w-[22px]" />
                    </div>
                    <p className="text-base leading-6 font-medium text-white">{t(benefit.labelKey)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-20 -mt-10 lg:col-span-6 lg:-ml-12 lg:mt-0">
            {messageKey && (
              <p
                role="status"
                className="mb-4 rounded-2xl border border-[#9CF2E8] bg-[#E6FFFB] px-4 py-3 text-sm leading-5 font-medium text-[#00504A]"
              >
                {t(messageKey)}
              </p>
            )}
            <RegisterForm />
          </div>
        </section>
      </main>
    </div>
  )
}
