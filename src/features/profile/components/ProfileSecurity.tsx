import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/app/hooks'
import { baseApi } from '@/app/baseApi'
import { ROUTES } from '@/constants/routes'
import { ConfirmDialog } from '@/components/organisms/ConfirmDialog'
import { Modal } from '@/components/molecules/Modal'
import { useLogoutMutation } from '@/features/auth/api/authApi'
import { clearSession } from '@/features/auth/slices/authSlice'

export function ProfileSecurity() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [logout, { isLoading: isLoggingOut }] = useLogoutMutation()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [logoutOpen, setLogoutOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await logout().unwrap()
    } catch {
      // Sesi lokal tetap dibersihkan meski request logout gagal.
    }
    dispatch(clearSession())
    dispatch(baseApi.util.resetApiState())
    setLogoutOpen(false)
    navigate(ROUTES.login, { replace: true })
  }

  return (
    <>
      <section aria-labelledby="profile-security-title" className="border-b border-[#E6BDB8]/60 pb-10">
        <h2
          id="profile-security-title"
          className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[22px] lg:leading-8"
        >
          {t('profile.security.title')}
        </h2>
        <button
          type="button"
          onClick={() => setPasswordOpen(true)}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#E6BDB8] bg-white px-6 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011] sm:w-auto"
        >
          {t('profile.security.changePassword')}
        </button>
        <p className="mt-4 text-sm leading-5 text-[#5c403c]">{t('profile.security.note')}</p>
      </section>

      <div>
        <button
          type="button"
          onClick={() => setLogoutOpen(true)}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#E6BDB8] bg-white px-6 text-sm leading-5 font-medium text-[#b70011] transition-colors hover:bg-[#FFF6F5]"
        >
          {t('profile.logout')}
        </button>
      </div>

      <Modal
        open={passwordOpen}
        title={t('profile.security.dialogTitle')}
        onClose={() => setPasswordOpen(false)}
        footer={
          <button
            type="button"
            onClick={() => setPasswordOpen(false)}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white hover:bg-[#dc2626]"
          >
            {t('profile.security.dialogClose')}
          </button>
        }
      >
        <p>{t('profile.security.dialogBody')}</p>
      </Modal>

      <ConfirmDialog
        open={logoutOpen}
        title={t('auth.logoutTitle')}
        description={t('auth.logoutDescription')}
        confirmLabel={t('auth.logoutConfirm')}
        loading={isLoggingOut}
        onConfirm={() => void handleLogout()}
        onCancel={() => setLogoutOpen(false)}
      />
    </>
  )
}