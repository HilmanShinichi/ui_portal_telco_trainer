import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Icon } from '@/components/atoms/Icon'
import { ROUTES } from '@/constants/routes'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <main className="grid min-h-dvh place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="text-sm font-bold tracking-widest text-sky-700 uppercase">Error 404</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{t('notFound.title')}</h1>
        <p className="mt-2 text-sm text-slate-600">{t('notFound.description')}</p>
        <Link
          to={ROUTES.landing}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 px-5 text-sm font-semibold text-white hover:bg-sky-800"
        >
          <Icon name="arrow-left" className="size-4" />
          {t('notFound.backHome')}
        </Link>
      </div>
    </main>
  )
}
