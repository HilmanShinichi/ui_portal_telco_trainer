import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import avatarAccount from '@/assets/svg/illustrations/avatar-account.svg'
import chevronRight from '@/assets/svg/icons/chevron-right.svg'
import quickFamily from '@/assets/svg/icons/quick-family.svg'
import quickPackage from '@/assets/svg/icons/quick-package.svg'
import quickSim from '@/assets/svg/icons/quick-sim.svg'
import quickVoucher from '@/assets/svg/icons/quick-voucher.svg'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { Spinner } from '@/components/atoms/Spinner'
import { ROUTES } from '@/constants/routes'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useGetMsisdnListQuery, useGetUsageSummaryQuery } from '@/features/dashboard/api/dashboardApi'
import { MsisdnSwitcher } from '@/features/dashboard/components/MsisdnSwitcher'
import { UsageChartPanel } from '@/features/dashboard/components/UsageChartPanel'
import { setActiveMsisdn } from '@/features/auth/slices/authSlice'
import { formatRupiah, maskMsisdn } from '@/utils/format'

const QUICK_LINKS = [
  { to: ROUTES.packages, labelKey: 'dashboard.quick.packages.label', icon: quickPackage },
  { to: ROUTES.voucher, labelKey: 'dashboard.quick.voucher.label', icon: quickVoucher },
  { to: ROUTES.profile, labelKey: 'dashboard.quick.family.label', icon: quickFamily },
  { to: ROUTES.buySim, labelKey: 'dashboard.quick.buySim.label', icon: quickSim },
] as const

function QuotaRing({ percent }: { percent: number }) {
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - Math.min(Math.max(percent, 0), 100) / 100)

  return (
    <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90 lg:h-[92px] lg:w-[92px]" aria-hidden="true">
      <circle cx="42" cy="42" r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="8" />
      <circle
        cx="42"
        cy="42"
        r={radius}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      />
    </svg>
  )
}

function SectionError({ message, onRetry, retryLabel }: { message: string; onRetry: () => void; retryLabel: string }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6BDB8]/60 bg-[#FFF6F5] px-4 py-3">
      <div className="flex items-start gap-2.5">
        <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="text-sm leading-5 font-semibold text-[#b70011]">{message}</p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-10 items-center rounded-full bg-[#b70011] px-4 text-sm font-medium text-white hover:bg-[#dc2626]"
      >
        {retryLabel}
      </button>
    </div>
  )
}

export default function DashboardPage() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const activeMsisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const { data: lines, isLoading: linesLoading } = useGetMsisdnListQuery()
  const { data, isLoading, isError, isFetching, refetch } = useGetUsageSummaryQuery(activeMsisdn)

  const percent = data ? Math.round((data.quotaLeftGb / Math.max(data.quotaTotalGb, 1)) * 100) : 0
  const quotaValue = data ? `${data.quotaLeftGb.toFixed(1).replace('.', ',')} GB` : ''
  const activePackages = data?.activePackages ?? []
  const isMultiPackage = activePackages.length > 1

  return (
    <div className="space-y-5 lg:space-y-6">
      <section className="dashboard-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-5 pb-24 text-white lg:px-8 lg:pt-6 lg:pb-28">
        <p className="mb-5 inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs leading-4 font-medium text-white/90">
          {t('dashboard.sampleBadge')}
        </p>

        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={avatarAccount} alt="" aria-hidden="true" className="h-14 w-14 shrink-0 rounded-2xl lg:h-16 lg:w-16" />
            <div className="min-w-0">
              <p className="text-xs leading-4 text-white/80 lg:text-sm">{t('dashboard.accountLabel')}</p>
              {linesLoading ? (
                <SkeletonBar className="mt-1 h-6 w-40 bg-white/30" />
              ) : (
                <p className="text-[17px] leading-6 font-bold tracking-tight whitespace-nowrap min-[420px]:text-xl lg:text-[28px] lg:leading-9">
                  {maskMsisdn(activeMsisdn)}
                </p>
              )}
            </div>
          </div>
          <MsisdnSwitcher
            value={activeMsisdn}
            options={lines ?? []}
            onChange={(msisdn) => dispatch(setActiveMsisdn(msisdn))}
            disabled={isFetching}
          />
        </div>

        <div className="mt-6 flex items-center justify-between gap-4 lg:mt-2 lg:justify-end">
          <div className="lg:text-right">
            <p className="text-xs leading-4 text-white/80 lg:text-sm">
              {isMultiPackage ? t('dashboard.totalQuotaLeft') : t('dashboard.quotaLeft')}
            </p>
            {isLoading ? (
              <SkeletonBar className="mt-2 h-10 w-36 bg-white/30" />
            ) : data ? (
              <>
                <p className="text-[34px] leading-10 font-bold tracking-tight lg:text-[44px] lg:leading-[52px]">
                  {quotaValue}{' '}
                  <span className="text-sm leading-5 font-medium text-white/85 lg:text-base">
                    {t('dashboard.quotaOf', { total: data.quotaTotalGb })}
                  </span>
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-xs leading-4 font-medium lg:bg-transparent lg:px-0">
                  <span className="h-2 w-2 rounded-full bg-[#9CF2E8]" />
                  {isMultiPackage
                    ? t('dashboard.activePackagesCount', { count: activePackages.length })
                    : t('dashboard.activeDays', { days: data.activeDays })}
                </p>
              </>
            ) : null}
          </div>
          {data && (
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center lg:h-[92px] lg:w-[92px]">
              <QuotaRing percent={percent} />
              <span className="absolute text-base leading-6 font-bold">{percent}%</span>
            </div>
          )}
        </div>
      </section>

      <section className="relative z-10 -mt-16 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-5 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:-mt-20 lg:px-8 lg:py-6">
        {isError && (
          <SectionError message={t('dashboard.loadErrorTitle')} onRetry={refetch} retryLabel={t('common.retry')} />
        )}

        {!isError && isMultiPackage && data && (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex items-center justify-between gap-4 lg:flex-1">
              <div>
                <p className="text-xs leading-4 text-[#5c403c] lg:text-sm">{t('dashboard.stat.balanceLabel')}</p>
                <p className="text-[28px] leading-9 font-bold tracking-tight text-[#141b2b] lg:text-[32px] lg:leading-10">
                  {formatRupiah(data.balance)}
                </p>
              </div>
              <Link
                to={ROUTES.wallet}
                className="inline-flex min-h-11 items-center rounded-full bg-[#b70011] px-5 text-sm leading-5 font-medium text-white hover:bg-[#dc2626]"
              >
                {t('dashboard.topUp')}
              </Link>
            </div>

            <span className="hidden h-12 w-px bg-[#E6BDB8]/60 lg:block" aria-hidden="true" />
            <span className="h-px w-full bg-[#E6BDB8]/50 lg:hidden" aria-hidden="true" />

            <div className="grid flex-1 gap-5 sm:grid-cols-2">
              {activePackages.map((activePackage, index) => (
                <div key={`${activePackage.packageId}-${index}`}>
                  <p className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#9CF2E8]/60 px-2.5 py-1 text-xs leading-4 font-semibold text-[#00504a]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#00655e]" aria-hidden="true" />
                      {t('dashboard.stat.planLabel')}
                    </span>
                    {index === activePackages.length - 1 && (
                      <span className="inline-flex rounded-full bg-[#FFDAD6] px-2.5 py-1 text-xs leading-4 font-semibold text-[#b70011]">
                        {t('dashboard.newBadge')}
                      </span>
                    )}
                  </p>
                  <p className="mt-2 text-lg leading-6 font-bold tracking-tight whitespace-nowrap text-[#141b2b] lg:text-[20px] lg:leading-7">
                    {activePackage.name}
                  </p>
                  <p className="mt-1 text-sm leading-5 text-[#5c403c]">
                    {t('dashboard.packageRemaining', {
                      left: `${activePackage.quotaLeftGb.toFixed(1).replace('.', ',')} GB`,
                      days: activePackage.validityDays,
                    })}
                  </p>
                </div>
              ))}
            </div>

            <Link
              to={ROUTES.packages}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[#E6BDB8] px-4 text-sm leading-5 font-medium whitespace-nowrap text-[#5c403c] hover:bg-[#FFF6F5]"
            >
              {t('dashboard.seeOtherPackages')}
            </Link>
          </div>
        )}

        {!isError && !isMultiPackage && (
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
            <div className="flex items-center justify-between gap-4 lg:flex-1">
              <div>
                <p className="text-xs leading-4 text-[#5c403c] lg:text-sm">{t('dashboard.stat.balanceLabel')}</p>
                {isLoading ? (
                  <SkeletonBar className="mt-2 h-8 w-40" />
                ) : (
                  <p className="text-[28px] leading-9 font-bold tracking-tight text-[#141b2b] lg:text-[32px] lg:leading-10">
                    {data ? formatRupiah(data.balance) : '—'}
                  </p>
                )}
              </div>
              <Link
                to={ROUTES.wallet}
                className="inline-flex min-h-11 items-center rounded-full bg-[#b70011] px-5 text-sm leading-5 font-medium text-white hover:bg-[#dc2626]"
              >
                {t('dashboard.topUp')}
              </Link>
            </div>

            <span className="hidden h-12 w-px bg-[#E6BDB8]/60 lg:block" aria-hidden="true" />
            <span className="h-px w-full bg-[#E6BDB8]/50 lg:hidden" aria-hidden="true" />

            <div className="flex items-center justify-between gap-4 lg:flex-1">
              <div>
                <p className="flex items-center gap-2 text-xs leading-4 text-[#5c403c] lg:text-sm">
                  {t('dashboard.stat.planLabel')}
                  <span className="h-2 w-2 rounded-full bg-[#00655e]" />
                </p>
                {isLoading ? (
                  <SkeletonBar className="mt-2 h-8 w-52" />
                ) : (
                  <p className="text-lg leading-6 font-bold tracking-tight whitespace-nowrap text-[#141b2b] lg:text-[26px] lg:leading-8">
                    {data?.plan ?? '—'}
                  </p>
                )}
              </div>
              <Link
                to={ROUTES.packages}
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-[#E6BDB8] px-4 text-sm leading-5 font-medium whitespace-nowrap text-[#5c403c] hover:bg-[#FFF6F5]"
              >
                {t('dashboard.seeOtherPackages')}
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="grid gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="rounded-[28px] border border-[#E6BDB8]/40 bg-[#FFF9F8] px-5 py-5 lg:col-span-7 lg:px-6 lg:py-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg leading-7 font-bold tracking-tight text-[#141b2b] lg:text-xl">
              {t('dashboard.usageTitle')}
            </h2>
            {isFetching && !isLoading && (
              <span role="status" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#b70011]">
                <Spinner className="size-3.5" />
                {t('dashboard.updating')}
              </span>
            )}
          </div>
          {isLoading && (
            <div className="flex h-44 items-end gap-3" aria-label={t('dashboard.loadingAria')}>
              {[40, 70, 55, 85, 95, 78, 62].map((height, index) => (
                <div key={index} className="flex h-full flex-1 items-end">
                  <SkeletonBar className="w-full rounded-full" style={{ height: `${height}%` }} />
                </div>
              ))}
            </div>
          )}
          {data && data.usage.length === 0 && (
            <p className="rounded-2xl border border-dashed border-[#E6BDB8] p-6 text-center text-sm text-[#5c403c]">
              {t('dashboard.usageEmpty')}
            </p>
          )}
          {data && data.usage.length > 0 && <UsageChartPanel data={data.usage} />}
        </div>

        <div className="lg:col-span-5">
          <h2 className="mb-3 text-lg leading-7 font-bold tracking-tight text-[#141b2b] lg:text-xl">
            {t('dashboard.quickTitle')}
          </h2>
          <ul className="space-y-3">
            {QUICK_LINKS.map((item) => (
              <li key={item.labelKey}>
                <Link
                  to={item.to}
                  className="flex min-h-[64px] items-center gap-3 rounded-[20px] border border-[#E6BDB8]/50 bg-white px-3 py-2.5 transition-colors hover:border-[#b70011]/40 hover:bg-[#FFF6F5]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFDAD6]">
                    <img src={item.icon} alt="" aria-hidden="true" className="h-5 w-5" />
                  </span>
                  <span className="flex-1 text-sm leading-5 font-semibold text-[#141b2b] lg:text-base">
                    {t(item.labelKey)}
                  </span>
                  <img src={chevronRight} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
