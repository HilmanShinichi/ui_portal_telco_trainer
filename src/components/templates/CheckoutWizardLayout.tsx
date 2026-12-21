import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router-dom'
import { Badge } from '@/components/atoms/Badge'
import { Icon } from '@/components/atoms/Icon'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { ROUTES } from '@/constants/routes'

export function CheckoutWizardLayout() {
  const { t } = useTranslation()

  return (
    <div className="min-h-dvh bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            to={ROUTES.dashboard}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <Icon name="arrow-left" className="size-4" />
            Dashboard
          </Link>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <span className="text-sm font-bold text-slate-900">{t('nav.buySim')}</span>
            <Badge tone="amber">{t('sim.wizardBadge')}</Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
