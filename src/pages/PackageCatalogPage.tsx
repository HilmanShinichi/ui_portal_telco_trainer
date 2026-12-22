import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import avatarAccount from '@/assets/svg/illustrations/avatar-account.svg'
import catalogWaveDesktop from '@/assets/svg/decorative/catalog-wave-desktop.svg'
import catalogWaveMobile from '@/assets/svg/decorative/catalog-wave-mobile.svg'
import warningTriangleLogin from '@/assets/svg/icons/warning-triangle-login.svg'
import { Button } from '@/components/atoms/Button'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { Spinner } from '@/components/atoms/Spinner'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useGetMsisdnListQuery, useGetUsageSummaryQuery } from '@/features/dashboard/api/dashboardApi'
import { MsisdnSwitcher } from '@/features/dashboard/components/MsisdnSwitcher'
import { setActiveMsisdn } from '@/features/auth/slices/authSlice'
import { useGetPackagesQuery, useToggleFavoritePackageMutation } from '@/features/packages/api/packagesApi'
import { ComparisonTable } from '@/features/packages/components/ComparisonTable'
import { PackageCard } from '@/features/packages/components/PackageCard'
import { packageDisplayName } from '@/features/packages/utils/packageDisplay'
import { MAX_COMPARE, clearCompare, toggleCompare } from '@/features/packages/slices/compareSlice'
import { RedeemVoucherForm } from '@/features/voucher/components/RedeemVoucherForm'
import { cn } from '@/utils/cn'
import { maskMsisdn } from '@/utils/format'

const PAYMENT_METHODS = [
  { id: 'wallet', labelKey: 'packages.payment.wallet' },
  { id: 'qris', labelKey: 'packages.payment.qris' },
  { id: 'va', labelKey: 'packages.payment.va' },
  { id: 'cc', labelKey: 'packages.payment.cc' },
] as const

type PaymentMethodId = (typeof PAYMENT_METHODS)[number]['id']

const SKELETON_CARDS = [
  { name: 'w-2/3', quota: 'w-1/2', price: 'w-1/3' },
  { name: 'w-3/4', quota: 'w-1/2', price: 'w-2/5' },
  { name: 'w-1/2', quota: 'w-3/5', price: 'w-1/3' },
] as const

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

/**
 * State loading per-section mengikuti Stitch "Katalog Paket Per-Section Loading":
 * daftar paket skeleton + status, perbandingan kosong, metode pembayaran sudah tampil, voucher error.
 */
function CatalogPerSectionLoading({
  activeMsisdn,
  onRetry,
}: {
  activeMsisdn: string
  onRetry: () => void
}) {
  const { t } = useTranslation()
  const [method, setMethod] = useState<PaymentMethodId>('wallet')

  return (
    <div>
      <section className="catalog-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-6 pb-28 text-white lg:px-8 lg:pt-8 lg:pb-32">
        <div className="relative z-10 space-y-4 lg:space-y-5">
          <p className="text-sm leading-5 text-white/90 lg:text-base">{t('packages.loading.eyebrow')}</p>
          <h1 className="text-[28px] leading-9 font-bold tracking-tight lg:text-[40px] lg:leading-[48px]">
            {t('packages.title')}
          </h1>
          <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
            <div className="inline-flex w-fit items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-[#141b2b] shadow-[0_4px_16px_-4px_rgba(17,24,39,0.18)]">
              <img
                src={avatarAccount}
                alt=""
                aria-hidden="true"
                className="h-7 w-7 shrink-0 rounded-full bg-[#fee2e2] object-cover"
              />
              <span className="text-sm leading-5 font-medium whitespace-nowrap tabular-nums lg:text-base">
                {t('dashboard.activeNumber')} {maskMsisdn(activeMsisdn)}
              </span>
            </div>
            <span className="inline-flex w-fit items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-sm leading-5 font-medium text-[#141b2b] shadow-[0_4px_16px_-4px_rgba(17,24,39,0.18)] lg:text-base">
              <Spinner className="size-4 text-[#dc2626]" />
              {t('packages.loading.updating')}
            </span>
          </div>
        </div>
      </section>

      <div className="relative z-10 -mt-16 rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_12px_36px_-8px_rgba(17,24,39,0.08)] sm:p-8 lg:-mt-20 lg:p-10">
        <div className="divide-y divide-[#E2E8F0]">
          <section aria-labelledby="packages-loading-list" aria-busy="true" className="pb-8 lg:pb-10">
            <div className="mb-6 flex items-center justify-between gap-3">
              <h2 id="packages-loading-list" className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
                {t('packages.loading.listTitle')}
              </h2>
              <span className="inline-flex shrink-0 items-center gap-2.5 text-xs leading-4 text-[#475569] sm:text-sm sm:leading-5 lg:text-base">
                <Spinner className="size-4 text-[#dc2626]" />
                {t('packages.loading.fetching')}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6" aria-label={t('packages.loadingAria')}>
              {SKELETON_CARDS.map((card, index) => (
                <div key={index} className="space-y-5 rounded-[20px] border border-[#E2E8F0] bg-white p-6" aria-hidden="true">
                  <SkeletonBar className={cn('h-5 rounded-xl', card.name)} style={SKELETON_STYLE} />
                  <SkeletonBar className={cn('h-10 rounded-xl', card.quota)} style={SKELETON_STYLE} />
                  <SkeletonBar className={cn('h-6 rounded-xl', card.price)} style={SKELETON_STYLE} />
                  <div className="pt-2">
                    <SkeletonBar className="h-12 w-full rounded-xl" style={SKELETON_STYLE} />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
              <input
                type="checkbox"
                disabled
                aria-hidden="true"
                className="size-[18px] cursor-not-allowed rounded border-[#94A3B8] bg-[#F1F5F9]"
              />
              <span className="cursor-not-allowed text-sm leading-5 text-[#475569]">{t('packages.compareLabel')}</span>
              <span className="text-sm leading-5 text-[#475569]">
                {t('packages.loading.compareNote', { max: MAX_COMPARE })}
              </span>
            </div>
          </section>

          <section aria-labelledby="packages-loading-comparison" className="py-8 lg:py-10">
            <h2 id="packages-loading-comparison" className="mb-3 text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
              {t('packages.comparisonTitle')}
            </h2>
            <p className="text-sm leading-5 text-[#475569] lg:text-base">{t('packages.loading.compareEmpty')}</p>
          </section>

          <section aria-labelledby="packages-loading-payment" className="py-8 lg:py-10">
            <h2 id="packages-loading-payment" className="mb-5 text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
              {t('packages.loading.paymentTitle')}
            </h2>
            <div className="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap lg:gap-3" role="radiogroup" aria-label={t('packages.loading.paymentTitle')}>
              {PAYMENT_METHODS.map((item) => {
                const selected = method === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setMethod(item.id)}
                    className={cn(
                      'inline-flex min-h-[44px] items-center justify-start gap-1.5 rounded-full border bg-white px-3 text-[13px] leading-4 font-medium whitespace-nowrap text-[#141b2b] transition-colors lg:justify-center lg:gap-2.5 lg:px-5 lg:text-base lg:leading-6',
                      selected ? 'border-2 border-[#991b1b] bg-[#fff5f5]' : 'border-[#E2E8F0] hover:border-[#991b1b]',
                    )}
                  >
                    <span>{t(item.labelKey)}</span>
                    {selected && (
                      <span className="text-xs leading-4 font-semibold whitespace-nowrap text-[#b70011]">{t('packages.loading.selected')}</span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>

          <section aria-labelledby="packages-loading-voucher" className="pt-8 lg:pt-10">
            <h2 id="packages-loading-voucher" className="mb-4 text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:mb-5 lg:text-[24px] lg:leading-8">
              {t('packages.voucher.title')}
            </h2>
            <div className="flex flex-col gap-4 rounded-2xl border border-[#fecaca] bg-[#fff5f5] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <img src={warningTriangleLogin} alt="" aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />
                <div>
                  <p className="text-base leading-6 font-semibold text-[#141b2b]">{t('packages.loading.voucherErrorTitle')}</p>
                  <p className="mt-0.5 text-sm leading-5 text-[#475569]">{t('packages.loading.voucherErrorBody')}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center self-start rounded-full bg-[#991b1b] px-6 text-sm leading-5 font-medium text-white transition-colors hover:bg-[#dc2626] active:scale-[0.98] sm:self-center"
              >
                {t('packages.loading.retry')}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default function PackageCatalogPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const activeMsisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const compareIds = useAppSelector((state) => state.compare.ids)

  const { data, isLoading, isError, refetch } = useGetPackagesQuery()
  const { data: lines } = useGetMsisdnListQuery()
  const { data: usage } = useGetUsageSummaryQuery(activeMsisdn)
  const [toggleFavorite] = useToggleFavoritePackageMutation()

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId | null>(null)

  const all = useMemo(() => data ?? [], [data])

  const activePackageIds = useMemo(
    () => new Set((usage?.activePackages ?? []).map((item) => item.packageId)),
    [usage],
  )

  /** Paket featured = paket aktif terakhir yang dibeli; fallback cocokkan dari teks plan lama. */
  const activePackageId = useMemo(() => {
    const activePackages = usage?.activePackages ?? []
    const lastActive = activePackages[activePackages.length - 1]
    if (lastActive && all.some((pkg) => pkg.id === lastActive.packageId)) {
      return lastActive.packageId
    }
    if (!usage) return null
    const plan = usage.plan.toLowerCase()
    return all.find((pkg) => plan.includes(packageDisplayName(pkg.name).toLowerCase()))?.id ?? null
  }, [all, usage])

  const compared = all.filter((pkg) => compareIds.includes(pkg.id))

  const handleBuy = (id: string) => {
    navigate(`/checkout/${id}`)
  }

  if (isLoading) {
    return <CatalogPerSectionLoading activeMsisdn={activeMsisdn} onRetry={() => void refetch()} />
  }

  return (
    <div className="space-y-10 lg:space-y-20">
      <section className="catalog-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-6 pb-24 text-white lg:px-8 lg:pt-10 lg:pb-36">
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <h1 className="text-[28px] leading-9 font-bold tracking-tight lg:text-[40px] lg:leading-[48px]">
            {t('packages.title')}
          </h1>

          <div className="flex items-center gap-3 rounded-full border border-white/25 bg-white/15 p-3 backdrop-blur-sm lg:gap-5 lg:rounded-[24px] lg:border-white/25 lg:bg-[#991b1b]/65 lg:px-6 lg:py-4">
            <img
              src={avatarAccount}
              alt=""
              aria-hidden="true"
              className="h-10 w-10 shrink-0 rounded-full bg-[#fff5f5] object-cover lg:h-12 lg:w-12"
            />
            <div className="flex min-w-0 flex-col">
              <span className="text-xs leading-4 text-white/90 lg:text-sm">{t('dashboard.activeNumber')}</span>
              <span className="text-[15px] leading-6 font-semibold tracking-wide whitespace-nowrap text-white tabular-nums lg:text-[20px] lg:leading-7">
                {maskMsisdn(activeMsisdn)}
              </span>
            </div>
            <MsisdnSwitcher
              variant="catalog"
              value={activeMsisdn}
              options={lines ?? []}
              onChange={(msisdn) => dispatch(setActiveMsisdn(msisdn))}
            />
          </div>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 left-0 leading-none">
          <img src={catalogWaveMobile} alt="" className="block h-12 w-full lg:hidden" />
          <img src={catalogWaveDesktop} alt="" className="hidden h-[88px] w-full lg:block" />
        </div>
      </section>

      <section aria-label={t('packages.selectionAria')} className="relative z-10 -mt-[104px] lg:-mt-[148px]">
        {isError && (
          <div role="alert" className="rounded-[28px] border border-[#E6BDB8]/60 bg-white p-6 shadow-[0_20px_40px_-12px_rgba(17,24,39,0.07)] lg:p-8">
            <p className="text-sm leading-5 font-semibold text-[#b70011]">{t('packages.loadError')}</p>
            <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
              {t('common.retry')}
            </Button>
          </div>
        )}

        {!isLoading && !isError && all.length === 0 && (
          <p className="rounded-[28px] border border-dashed border-[#E6BDB8] bg-white p-8 text-center text-sm leading-5 text-[#5c403c]">
            {t('packages.empty')}
          </p>
        )}

        {!isLoading && !isError && all.length > 0 && (
          <>
            <div className="grid gap-4 lg:grid-cols-3 lg:items-end lg:gap-8">
              {all.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  pkg={pkg}
                  isActive={pkg.id === activePackageId}
                  isPurchased={activePackageIds.has(pkg.id)}
                  isComparing={compareIds.includes(pkg.id)}
                  onToggleFavorite={() => void toggleFavorite(pkg.id)}
                  onToggleCompare={() => dispatch(toggleCompare(pkg.id))}
                  onBuy={() => handleBuy(pkg.id)}
                />
              ))}
            </div>
            <p className="mt-4 px-1 text-sm leading-5 text-[#5c403c] lg:mt-8">
              {t('packages.compareNote', { max: MAX_COMPARE })}
            </p>
          </>
        )}
      </section>

      <section aria-labelledby="packages-comparison-title">
        <div className="mb-0 flex flex-wrap items-center justify-between gap-2 lg:mb-6">
          <h2 id="packages-comparison-title" className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
            {t('packages.comparisonTitle')}
          </h2>
          {compareIds.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => dispatch(clearCompare())}>
              {t('packages.clearCompare')}
            </Button>
          )}
        </div>
        <ComparisonTable packages={compared} activePackageId={activePackageId} />
      </section>

      <section className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div
          id="packages-payment"
          aria-labelledby="packages-payment-title"
          className="scroll-mt-24 rounded-[20px] border border-[#E6BDB8]/60 bg-white p-4 lg:col-span-7 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
        >
          <h2 id="packages-payment-title" className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
            {t('packages.payment.title')}
          </h2>
          <p className="mt-2 text-base leading-6 text-[#5c403c]">{t('packages.payment.description')}</p>
          <div className="mt-4 flex flex-wrap gap-2 lg:mt-6 lg:gap-3" role="group" aria-label={t('packages.payment.title')}>
            {PAYMENT_METHODS.map((method) => {
              const selected = paymentMethod === method.id
              return (
                <button
                  key={method.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    'inline-flex min-h-[44px] items-center justify-center rounded-xl border px-3.5 text-sm leading-5 font-medium transition-colors lg:rounded-full lg:px-5 lg:text-base lg:leading-6',
                    selected
                      ? 'border-[#b70011] bg-white text-[#b70011]'
                      : 'border-[#E6BDB8] bg-[#fff6f5] text-[#141b2b] hover:border-[#b70011] hover:text-[#b70011] lg:bg-[#fff5f5]',
                  )}
                >
                  {t(method.labelKey)}
                </button>
              )
            })}
          </div>
        </div>

        <div
          aria-labelledby="packages-voucher-title"
          className="rounded-[20px] border border-[#E6BDB8]/60 bg-white p-4 lg:col-span-5 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0"
        >
          <h2 id="packages-voucher-title" className="mb-4 text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:mb-4 lg:text-[24px] lg:leading-8">
            {t('packages.voucher.title')}
          </h2>
          <RedeemVoucherForm variant="embedded" />
        </div>
      </section>
    </div>
  )
}
