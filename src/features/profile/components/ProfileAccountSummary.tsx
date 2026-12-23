import { useTranslation } from 'react-i18next'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { Spinner } from '@/components/atoms/Spinner'
import { useGetUsageSummaryQuery } from '@/features/dashboard/api/dashboardApi'
import { formatRupiah } from '@/utils/format'

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

function formatGbValue(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ',')
}

export function ProfileAccountSummary({ msisdn }: { msisdn: string }) {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useGetUsageSummaryQuery(msisdn)

  const remainingPercent =
    data && data.quotaTotalGb > 0
      ? Math.min(Math.max((data.quotaLeftGb / data.quotaTotalGb) * 100, 0), 100)
      : 0
  const radius = 34
  const circumference = 2 * Math.PI * radius
  const ringOffset = circumference * (1 - remainingPercent / 100)
  const totalQuota = data ? formatGbValue(data.quotaTotalGb) : ''

  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label={t('profile.summary.loading')}
        className="relative z-10 -mt-16 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-6 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:-mt-24 lg:px-10 lg:py-8"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[24px] lg:leading-8">
            {t('profile.summary.title')}
          </h2>
          <span role="status" className="inline-flex items-center gap-2 text-xs font-medium text-[#b70011] sm:text-sm lg:text-base">
            <Spinner className="size-3.5" />
            {t('profile.summary.loading')}
          </span>
        </div>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            <div className="space-y-2.5">
              <SkeletonBar className="h-3.5 w-28" style={SKELETON_STYLE} />
              <SkeletonBar className="h-7 w-56" style={SKELETON_STYLE} />
            </div>
            <div className="space-y-2.5">
              <SkeletonBar className="h-3.5 w-36" style={SKELETON_STYLE} />
              <SkeletonBar className="h-7 w-44" style={SKELETON_STYLE} />
            </div>
          </div>
          <div className="flex items-center gap-5 lg:col-span-4 lg:justify-end">
            <SkeletonBar className="h-20 w-20" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
            <SkeletonBar className="h-5 w-40" style={SKELETON_STYLE} />
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="relative z-10 -mt-16 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-6 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:-mt-24 lg:px-10 lg:py-8">
      <h2 className="sr-only">{t('profile.summary.title')}</h2>

      {isError || !data ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E6BDB8]/60 bg-[#FDECEA] px-4 py-3">
          <div className="flex items-start gap-2.5">
            <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-sm leading-5 font-semibold text-[#b70011]">{t('profile.summary.loadError')}</p>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex min-h-10 items-center rounded-full bg-[#b70011] px-4 text-sm font-medium text-white hover:bg-[#dc2626]"
          >
            {t('profile.identity.retry')}
          </button>
        </div>
      ) : (
        <div className="lg:grid lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className="lg:col-span-8 lg:grid lg:grid-cols-2 lg:gap-8">
            <div className="flex items-center justify-between gap-4 lg:block">
              <div>
                <p className="text-sm leading-5 text-[#5c403c]">{t('profile.summary.planLabel')}</p>
                <p className="mt-1.5 text-[22px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[26px] lg:leading-8">
                  {data.plan}
                </p>
              </div>
              <div className="relative h-20 w-20 shrink-0 lg:hidden">
                <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" role="img" aria-label={t('profile.summary.ringAria', { value: totalQuota })}>
                  <circle cx="40" cy="40" r={radius} fill="none" stroke="#FFE3E1" strokeWidth="6" />
                  <circle
                    cx="40"
                    cy="40"
                    r={radius}
                    fill="none"
                    stroke="#b70011"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <span className="absolute inset-0 grid place-items-center text-sm leading-5 font-bold tracking-tight whitespace-nowrap text-[#141b2b] tabular-nums">
                  {t('profile.summary.quota', { value: totalQuota })}
                </span>
              </div>
            </div>
            <div className="mt-4 border-t border-[#E6BDB8]/60 pt-4 lg:mt-0 lg:border-0 lg:pt-0">
              <p className="text-sm leading-5 text-[#5c403c]">{t('profile.summary.balanceLabel')}</p>
              <p className="mt-1.5 text-[22px] leading-7 font-bold tracking-tight text-[#b70011] tabular-nums lg:text-[26px] lg:leading-8 lg:text-[#141b2b]">
                {formatRupiah(data.balance)}
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-5 lg:col-span-4 lg:flex lg:justify-end">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90" role="img" aria-label={t('profile.summary.ringAria', { value: totalQuota })}>
                <circle cx="40" cy="40" r={radius} fill="none" stroke="#FFE3E1" strokeWidth="6" />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#b70011"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute inset-0 grid place-items-center text-base leading-5 font-bold tracking-tight whitespace-nowrap text-[#141b2b] tabular-nums">
                {t('profile.summary.quota', { value: totalQuota })}
              </span>
            </div>
            <p className="text-lg leading-7 font-semibold text-[#141b2b]">{data.plan}</p>
          </div>
        </div>
      )}
    </section>
  )
}