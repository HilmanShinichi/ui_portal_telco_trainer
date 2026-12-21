import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useNavigate } from 'react-router-dom'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { Navbar } from '@/components/organisms/Navbar'
import { Sidebar } from '@/components/organisms/Sidebar'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useLogoutMutation } from '@/features/auth/api/authApi'
import { clearSession } from '@/features/auth/slices/authSlice'
import { ROUTES } from '@/constants/routes'

export function DashboardLayout() {
  const { t } = useTranslation()
  const { name, msisdn } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [logout, { isLoading }] = useLogoutMutation()
  const [confirmOpen, setConfirmOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await logout().unwrap()
    } catch {
      // Sesi lokal tetap dibersihkan meski request logout gagal.
    }
    dispatch(clearSession())
    setConfirmOpen(false)
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <div className="min-h-dvh bg-slate-50">
      <Navbar userName={name ?? t('common.customer')} msisdn={msisdn ?? ''} onLogout={() => setConfirmOpen(true)} />

      <div className="mx-auto flex max-w-6xl gap-6 px-4 py-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <div className="sticky top-24">
            <Sidebar />
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>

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
