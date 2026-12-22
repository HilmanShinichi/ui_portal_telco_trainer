import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '@/components/atoms/Spinner'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ROUTES } from '@/constants/routes'
import { useGetSessionQuery } from '@/features/auth/api/authApi'
import { setSession } from '@/features/auth/slices/authSlice'

export function ProtectedRoute() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated)
  const location = useLocation()
  const { data: session, isLoading } = useGetSessionQuery(undefined, {
    skip: isAuthenticated,
  })

  useEffect(() => {
    if (session) dispatch(setSession(session))
  }, [session, dispatch])

  if (isAuthenticated) return <Outlet />

  if (isLoading || session) {
    return (
      <div
        className="grid min-h-dvh place-items-center bg-[#FFF6F5] text-[#b70011]"
        role="status"
        aria-label={t('common.loadingPage')}
      >
        <Spinner className="size-8" />
      </div>
    )
  }

  return <Navigate to={ROUTES.login} state={{ from: location }} replace />
}
