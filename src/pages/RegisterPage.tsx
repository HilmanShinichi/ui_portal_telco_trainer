import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'
import { RegisterForm } from '@/features/auth/components/RegisterForm'
import { ROUTES } from '@/constants/routes'

export default function RegisterPage() {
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
      <RegisterForm />
      <p className="text-center text-sm text-slate-600">
        {t('auth.haveAccount')}{' '}
        <Link to={ROUTES.login} className="font-semibold text-sky-700 hover:text-sky-900">
          {t('auth.loginHere')}
        </Link>
      </p>
    </div>
  )
}
