import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/atoms/Button'
import { Icon, type IconName } from '@/components/atoms/Icon'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { StatCard } from '@/components/molecules/StatCard'
import { ROUTES } from '@/constants/routes'
import { useGetMsisdnListQuery, useGetUsageSummaryQuery } from '@/features/dashboard/api/dashboardApi'
import { MsisdnSwitcher } from '@/features/dashboard/components/MsisdnSwitcher'
import { UsageChartPanel } from '@/features/dashboard/components/UsageChartPanel'
import { setActiveMsisdn } from '@/features/auth/slices/authSlice'
import { formatGb, formatRupiah } from '@/utils/format'

const QUICK_LINKS: Array<{ to: string; labelKey: string; descriptionKey: string; icon: IconName }> = [
  {
    to: ROUTES.packages,
    labelKey: 'dashboard.quick.packages.label',
    descriptionKey: 'dashboard.quick.packages.description',
    icon: 'package',
  },
  {
    to: ROUTES.wallet,
    labelKey: 'dashboard.quick.wallet.label',
    descriptionKey: 'dashboard.quick.wallet.description',
    icon: 'wallet',
  },
  {
    to: ROUTES.voucher,
    labelKey: 'dashboard.quick.voucher.label',
    descriptionKey: 'dashboard.quick.voucher.description',
    icon: 'ticket',
  },
  {
    to: ROUTES.buySim,
    labelKey: 'dashboard.quick.buySim.label',
    descriptionKey: 'dashboard.quick.buySim.description',
    icon: 'sim',
  },
]

export default function DashboardPage() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const activeMsisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const { data: lines } = useGetMsisdnListQuery()
  const { data, isLoading, isError, isFetching, refetch } = useGetUsageSummaryQuery(activeMsisdn)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('dashboard.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('dashboard.subtitle')}</p>
        </div>
        <MsisdnSwitcher
          value={activeMsisdn}
          options={lines ?? []}
          onChange={(msisdn) => dispatch(setActiveMsisdn(msisdn))}
          disabled={isFetching}
        />
      </header>

      {isLoading && (
        <div className="space-y-4" aria-label={t('dashboard.loadingAria')}>
          <div className="grid gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-white p-4">
                <SkeletonBar className="h-4 w-1/2" />
                <SkeletonBar className="mt-3 h-8 w-2/3" />
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <SkeletonBar className="h-52 w-full" />
          </div>
        </div>
      )}

      {isError && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <p className="font-semibold">{t('dashboard.loadErrorTitle')}</p>
          <p className="mt-1">{t('dashboard.loadErrorBody')}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      )}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              label={t('dashboard.stat.quotaLabel')}
              value={formatGb(data.quotaLeftGb)}
              hint={t('dashboard.stat.quotaHint', { total: data.quotaTotalGb, days: data.activeDays })}
              tone="sky"
            />
            <StatCard
              label={t('dashboard.stat.balanceLabel')}
              value={formatRupiah(data.balance)}
              hint={t('dashboard.stat.balanceHint')}
              tone="teal"
            />
            <StatCard
              label={t('dashboard.stat.planLabel')}
              value={data.plan}
              hint={t('dashboard.stat.planHint')}
              tone="emerald"
            />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-900">{t('dashboard.usageTitle')}</h2>
              {isFetching && (
                <span role="status" className="text-xs font-semibold text-sky-700">
                  {t('dashboard.updating')}
                </span>
              )}
            </div>
            {data.usage.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                {t('dashboard.usageEmpty')}
              </p>
            ) : (
              <div className="mt-3">
                <UsageChartPanel data={data.usage} />
              </div>
            )}
          </section>
        </>
      )}

      <section>
        <h2 className="text-base font-bold text-slate-900">{t('dashboard.quickTitle')}</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-sky-300 hover:bg-sky-50/50"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-sky-50 text-sky-700 group-hover:bg-sky-700 group-hover:text-white">
                <Icon name={item.icon} className="size-5" />
              </span>
              <p className="mt-3 text-sm font-bold text-slate-900">{t(item.labelKey)}</p>
              <p className="text-xs text-slate-600">{t(item.descriptionKey)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
