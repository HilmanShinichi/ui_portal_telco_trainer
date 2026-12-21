import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router-dom'
import { Icon } from '@/components/atoms/Icon'
import { Button } from '@/components/atoms/Button'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { NAV_ITEMS } from '@/constants/navigation'
import { APP_NAME, ROUTES } from '@/constants/routes'
import { cn } from '@/utils/cn'
import { formatMsisdn } from '@/utils/format'

type NavbarProps = {
  userName: string
  msisdn: string
  onLogout: () => void
}

export function Navbar({ userName, msisdn, onLogout }: NavbarProps) {
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to={ROUTES.dashboard} className="flex items-center gap-2.5 font-extrabold tracking-tight text-slate-900">
          <span className="grid size-9 place-items-center rounded-xl bg-sky-700 text-white">
            <Icon name="sim" className="size-5" />
          </span>
          <span className="hidden sm:inline">{APP_NAME}</span>
          <span className="sm:hidden">Telco</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher />
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-900">{userName}</p>
            <p className="font-mono text-xs text-slate-500">{formatMsisdn(msisdn)}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onLogout}>
            <Icon name="logout" className="size-4" />
            {t('nav.logout')}
          </Button>
        </div>
      </div>

      <nav aria-label={t('nav.mobileLabel')} className="border-t border-slate-100 lg:hidden">
        <ul className="flex gap-1 overflow-x-auto px-3 py-2">
          {NAV_ITEMS.map((item) => (
            <li key={item.to} className="shrink-0">
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold whitespace-nowrap',
                    isActive ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                <Icon name={item.icon} className="size-4" />
                {t(item.labelKey)}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
