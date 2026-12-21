import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router-dom'
import { Icon } from '@/components/atoms/Icon'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { APP_NAME, ROUTES } from '@/constants/routes'

const HIGHLIGHTS = [
  { icon: 'shield' as const, textKey: 'auth.highlights.security' },
  { icon: 'chart' as const, textKey: 'auth.highlights.usage' },
  { icon: 'package' as const, textKey: 'auth.highlights.features' },
]

export function AuthLayout() {
  const { t } = useTranslation()

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to={ROUTES.landing} className="flex items-center gap-2.5 font-extrabold text-slate-900">
            <span className="grid size-9 place-items-center rounded-xl bg-sky-700 text-white">
              <Icon name="sim" className="size-5" />
            </span>
            <span className="hidden sm:inline">{APP_NAME}</span>
          </Link>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link to={ROUTES.landing} className="text-sm font-semibold text-slate-600 hover:text-slate-900">
              {t('auth.backHome')}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.05fr_1fr] lg:items-start">
        <section className="hidden lg:block">
          <div className="rounded-3xl bg-gradient-to-br from-sky-900 via-sky-800 to-teal-800 p-8 text-white">
            <p className="text-xs font-bold tracking-widest text-sky-200 uppercase">Telco Self-Care</p>
            <h1 className="mt-3 text-3xl leading-tight font-extrabold tracking-tight">{t('auth.heroTitle')}</h1>
            <p className="mt-3 text-sm text-sky-100">{t('auth.heroSubtitle')}</p>
            <ul className="mt-6 space-y-3">
              {HIGHLIGHTS.map((item) => (
                <li key={item.textKey} className="flex items-start gap-3 text-sm text-sky-50">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-white/15">
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  {t(item.textKey)}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="w-full">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
