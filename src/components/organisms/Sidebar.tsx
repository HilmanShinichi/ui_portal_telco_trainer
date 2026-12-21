import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router-dom'
import { Icon } from '@/components/atoms/Icon'
import { NAV_ITEMS } from '@/constants/navigation'
import { cn } from '@/utils/cn'

export function Sidebar() {
  const { t } = useTranslation()

  return (
    <nav aria-label={t('nav.mainLabel')} className="rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
      <ul className="space-y-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive ? 'bg-sky-100 text-sky-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              <Icon name={item.icon} className="size-5" />
              {t(item.labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
