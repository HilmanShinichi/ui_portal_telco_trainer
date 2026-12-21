import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { LoginForm } from '@/features/auth/components/LoginForm'
import { ROUTES } from '@/constants/routes'

export default function LoginPage() {
  const { t } = useTranslation()
  const location = useLocation()
  const messageKey = (location.state as { messageKey?: string } | null)?.messageKey

  return (
    <div className="space-y-4">
      {messageKey && (
        <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          {t(messageKey)}
        </p>
      )}
      <LoginForm />
      <p className="text-center text-sm text-slate-600">
        {t('auth.noAccount')}{' '}
        <Link to={ROUTES.register} className="font-semibold text-sky-700 hover:text-sky-900">
          {t('auth.registerNow')}
        </Link>
      </p>
    </div>
  )
}
