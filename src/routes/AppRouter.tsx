import { lazy, Suspense } from 'react'
import { useTranslation } from 'react-i18next'
import { Route, Routes } from 'react-router-dom'
import { Spinner } from '@/components/atoms/Spinner'
import { CheckoutWizardLayout } from '@/components/templates/CheckoutWizardLayout'
import { DashboardLayout } from '@/components/templates/DashboardLayout'
import { ROUTES } from '@/constants/routes'
import { ProtectedRoute } from './ProtectedRoute'

const LandingPage = lazy(() => import('@/pages/LandingPage'))
const RegisterPage = lazy(() => import('@/pages/RegisterPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const DashboardPage = lazy(() => import('@/pages/DashboardPage'))
const PackageCatalogPage = lazy(() => import('@/pages/PackageCatalogPage'))
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'))
const WalletPage = lazy(() => import('@/pages/WalletPage'))
const RedeemVoucherPage = lazy(() => import('@/pages/RedeemVoucherPage'))
const FamilyQuotaPage = lazy(() => import('@/pages/FamilyQuotaPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const BuySimWizardPage = lazy(() => import('@/pages/BuySimWizardPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function RouteFallback() {
  const { t } = useTranslation()
  return (
    <div className="grid min-h-dvh place-items-center bg-slate-50 text-sky-700" role="status" aria-label={t('common.loadingPage')}>
      <Spinner className="size-8" />
    </div>
  )
}

export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route path={ROUTES.landing} element={<LandingPage />} />
        <Route path={ROUTES.register} element={<RegisterPage />} />
        <Route path={ROUTES.login} element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path={ROUTES.dashboard} element={<DashboardPage />} />
            <Route path={ROUTES.packages} element={<PackageCatalogPage />} />
            <Route path={ROUTES.checkout} element={<CheckoutPage />} />
            <Route path={ROUTES.wallet} element={<WalletPage />} />
            <Route path={ROUTES.voucher} element={<RedeemVoucherPage />} />
            <Route path={ROUTES.family} element={<FamilyQuotaPage />} />
            <Route path={ROUTES.profile} element={<ProfilePage />} />
          </Route>
          <Route element={<CheckoutWizardLayout />}>
            <Route path={ROUTES.buySim} element={<BuySimWizardPage />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
