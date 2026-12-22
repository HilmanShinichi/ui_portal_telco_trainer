import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import logoutOutline from '@/assets/svg/icons/logout-outline.svg'
import signalPrimary from '@/assets/svg/icons/signal-primary.svg'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { baseApi } from '@/app/baseApi'
import { useLogoutMutation } from '@/features/auth/api/authApi'
import { clearSession } from '@/features/auth/slices/authSlice'
import { APP_NAME, ROUTES } from '@/constants/routes'
import { cn } from '@/utils/cn'

const DASHBOARD_NAV = [
  { labelKey: 'nav.dashboard', to: ROUTES.dashboard },
  { labelKey: 'nav.packages', to: ROUTES.packages },
  { labelKey: 'nav.family', to: ROUTES.profile },
  { labelKey: 'nav.profile', to: ROUTES.profile },
] as const

const MORE_NAV = [
  { labelKey: 'nav.wallet', to: ROUTES.wallet },
  { labelKey: 'nav.voucher', to: ROUTES.voucher },
  { labelKey: 'nav.buySim', to: ROUTES.buySim },
] as const

export function DashboardLayout() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [logout, { isLoading }] = useLogoutMutation()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [moreOpen, setMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)

  useEffect(() => {
    if (!moreOpen) return
    const close = (event: MouseEvent) => {
      if (!moreRef.current?.contains(event.target as Node)) setMoreOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [moreOpen])

  const handleLogout = async () => {
    try {
      await logout().unwrap()
    } catch {
      // Sesi lokal tetap dibersihkan meski request logout gagal.
    }
    dispatch(clearSession())
    dispatch(baseApi.util.resetApiState())
    setConfirmOpen(false)
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="min-h-dvh bg-[#FFF6F5] font-sans text-[#141b2b] antialiased selection:bg-[#FFDAD6] selection:text-[#410002]">
      <div className="mx-auto w-full max-w-[1280px] px-4 pt-4 sm:px-6 lg:px-8">
        <header className="rounded-[28px] border border-[#E6BDB8]/40 bg-white px-4 py-3 shadow-[0_2px_8px_-2px_rgba(20,27,43,0.05),0_10px_28px_-6px_rgba(20,27,43,0.08)] lg:px-6">
          <div className="flex items-center justify-between gap-3">
            <Link
              to={ROUTES.dashboard}
              className="flex items-center gap-2.5 text-[15px] leading-6 font-bold tracking-tight whitespace-nowrap text-[#b70011] lg:text-[18px] lg:leading-7"
            >
              <img src={signalPrimary} alt="" aria-hidden="true" className="hidden h-5 w-5 lg:block" />
              {APP_NAME}
            </Link>

            <nav aria-label={t('nav.mainLabel')} className="hidden items-center gap-1 lg:flex">
              {DASHBOARD_NAV.map((item) => (
                <NavLink
                  key={item.labelKey}
                  to={item.to}
                  end={item.to === ROUTES.dashboard}
                  className={({ isActive }) =>
                    cn(
                      'inline-flex h-10 items-center rounded-full px-4 text-sm leading-5 font-medium transition-colors',
                      isActive
                        ? 'bg-[#b70011] text-white'
                        : 'text-[#5c403c] hover:bg-[#FFF6F5] hover:text-[#141b2b]',
                    )
                  }
                >
                  {t(item.labelKey)}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              <div ref={moreRef} className="relative hidden lg:block">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={moreOpen}
                  onClick={() => setMoreOpen((current) => !current)}
                  className="inline-flex min-h-11 items-center rounded-full px-3 text-sm leading-none font-medium text-[#5c403c] hover:bg-[#FFF6F5]"
                >
                  {t('nav.more')}
                </button>
                {moreOpen && (
                  <ul
                    role="menu"
                    className="absolute right-0 z-30 mt-2 w-48 overflow-hidden rounded-2xl border border-[#E6BDB8]/50 bg-white py-1 shadow-[0_12px_32px_-12px_rgba(20,27,43,0.35)]"
                  >
                    {MORE_NAV.map((item) => (
                      <li key={item.to} role="none">
                        <Link
                          role="menuitem"
                          to={item.to}
                          onClick={() => setMoreOpen(false)}
                          className="block px-4 py-2.5 text-sm font-medium text-[#141b2b] hover:bg-[#FFF6F5]"
                        >
                          {t(item.labelKey)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <LanguageSwitcher variant="login" />
              <button
                type="button"
                onClick={() => setConfirmOpen(true)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#E6BDB8]/70 px-3 text-sm leading-none font-medium text-[#5c403c] transition-colors hover:bg-[#FFF6F5] lg:px-4"
              >
                <img src={logoutOutline} alt="" aria-hidden="true" className="hidden h-4 w-4 lg:block" />
                {t('nav.logout')}
              </button>
            </div>
          </div>

          <nav aria-label={t('nav.mobileLabel')} className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-1 lg:hidden">
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((current) => !current)}
                className="inline-flex min-h-10 items-center rounded-full px-3.5 text-sm leading-none font-medium text-[#5c403c]"
              >
                {t('nav.more')}
              </button>
              {moreOpen && (
                <ul
                  role="menu"
                  className="absolute left-0 z-30 mt-2 w-48 overflow-hidden rounded-2xl border border-[#E6BDB8]/50 bg-white py-1 shadow-[0_12px_32px_-12px_rgba(20,27,43,0.35)]"
                >
                  {MORE_NAV.map((item) => (
                    <li key={item.to} role="none">
                      <Link
                        role="menuitem"
                        to={item.to}
                        onClick={() => setMoreOpen(false)}
                        className="block px-4 py-2.5 text-sm font-medium text-[#141b2b] hover:bg-[#FFF6F5]"
                      >
                        {t(item.labelKey)}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {DASHBOARD_NAV.map((item) => (
              <NavLink
                key={item.labelKey}
                to={item.to}
                end={item.to === ROUTES.dashboard}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-10 items-center rounded-full px-3.5 text-sm leading-none font-medium',
                    isActive ? 'bg-[#b70011] text-white' : 'text-[#5c403c]',
                  )
                }
              >
                {t(item.labelKey)}
              </NavLink>
            ))}
          </nav>
        </header>
      </div>

      <main className="mx-auto w-full max-w-[1280px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <Outlet context={{ isAuthenticated }} />
      </main>

      <ConfirmDialog
        open={confirmOpen}
        title={t('auth.logoutTitle')}
        description={t('auth.logoutDescription')}
        confirmLabel={t('auth.logoutConfirm')}
        loading={isLoading}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
