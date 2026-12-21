import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { APP_NAME, ROUTES } from '@/constants/routes'
import { RegisterForm } from '@/features/auth/components/RegisterForm'

type BenefitIconName = 'quota' | 'packages' | 'family'

const BENEFITS: Array<{ icon: BenefitIconName; labelKey: string }> = [
  { icon: 'quota', labelKey: 'auth.register.benefits.quota' },
  { icon: 'packages', labelKey: 'auth.register.benefits.packages' },
  { icon: 'family', labelKey: 'auth.register.benefits.family' },
]

function LogoMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#b70011] text-white">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 20h.01" />
        <path d="M7 20v-4" />
        <path d="M12 20v-8" />
        <path d="M17 20V8" />
        <path d="M22 4v16" />
      </svg>
    </span>
  )
}

function DesktopBenefitIcon({ name }: { name: BenefitIconName }) {
  const svgProps = {
    viewBox: '0 0 24 24',
    width: 22,
    height: 22,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (name === 'quota') {
    return (
      <svg {...svgProps}>
        <path d="M12 2v4" />
        <path d="m16.2 7.8 2.9-2.9" />
        <path d="M18 12h4" />
        <path d="m16.2 16.2 2.9 2.9" />
        <path d="M12 18v4" />
        <path d="m4.9 19.1 2.9-2.9" />
        <path d="M2 12h4" />
        <path d="m4.9 4.9 2.9 2.9" />
      </svg>
    )
  }

  if (name === 'packages') {
    return (
      <svg {...svgProps}>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M7 10h10" />
        <path d="M7 14h6" />
      </svg>
    )
  }

  return (
    <svg {...svgProps}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

function MobileBenefitIcon({ name }: { name: BenefitIconName }) {
  const svgProps = {
    viewBox: '0 0 24 24',
    className: 'h-4 w-4 text-white',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (name === 'quota') {
    return (
      <svg {...svgProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    )
  }

  if (name === 'packages') {
    return (
      <svg {...svgProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    )
  }

  return (
    <svg {...svgProps}>
      <circle cx="9" cy="10" r="3" />
      <circle cx="16" cy="11" r="2.5" />
      <path d="M4 19c0-2.5 2.2-4 5-4s5 1.5 5 4" />
      <path d="M14 19c.3-1.8 1.6-3 3.5-3 1.5 0 2.5.8 2.5 2.5" />
    </svg>
  )
}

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
            <li key={benefit.icon} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/15">
                <MobileBenefitIcon name={benefit.icon} />
              </span>
              <span className="text-sm leading-5 text-white">{t(benefit.labelKey)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pointer-events-none absolute right-0 bottom-0 left-0 w-full overflow-hidden leading-none">
        <svg
          aria-hidden="true"
          className="h-10 w-full"
          viewBox="0 0 390 40"
          preserveAspectRatio="none"
          fill="#FFF6F5"
        >
          <path d="M0,18 C90,42 240,-4 390,22 L390,40 L0,40 Z" />
        </svg>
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
          <LogoMark />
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
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-full w-24 text-[#FFF6F5]"
              viewBox="0 0 100 600"
              preserveAspectRatio="none"
              fill="none"
            >
              <path
                d="M100,0 L100,600 L28,600 C72,480 12,380 42,260 C68,155 15,75 45,0 Z"
                fill="currentColor"
                opacity="0.14"
              />
            </svg>

            <div className="relative z-10 max-w-lg">
              <h1 className="mb-10 text-[40px] leading-[48px] font-bold tracking-[-0.02em] text-white">
                {t('auth.register.title')}
              </h1>
              <div className="space-y-6">
                {BENEFITS.map((benefit) => (
                  <div key={benefit.icon} className="flex items-center gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white">
                      <DesktopBenefitIcon name={benefit.icon} />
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
