import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import plusWhite from '@/assets/svg/icons/plus-white.svg'
import simMuted from '@/assets/svg/icons/sim-muted.svg'
import smartphonePrimary from '@/assets/svg/icons/smartphone-primary.svg'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { ROUTES } from '@/constants/routes'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useGetMsisdnListQuery } from '@/features/dashboard/api/dashboardApi'
import { setActiveMsisdn } from '@/features/auth/slices/authSlice'
import { maskMsisdn } from '@/utils/format'
import { cn } from '@/utils/cn'

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

export function ProfileNumbers() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const activeMsisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const { data: lines, isLoading, isError, refetch } = useGetMsisdnListQuery()

  return (
    <section aria-labelledby="profile-numbers-title">
      <h2
        id="profile-numbers-title"
        className="text-[22px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[26px] lg:leading-8"
      >
        {t('profile.numbers.title')}
      </h2>

      {isLoading && (
        <div aria-busy="true" aria-label={t('profile.numbers.loadingAria')} className="mt-5">
          <ul className="divide-y divide-[#E6BDB8]/60 border-y border-[#E6BDB8]/60">
            {[0, 1, 2].map((index) => (
              <li key={index} className="flex min-h-16 items-center gap-4 py-4" aria-hidden="true">
                <SkeletonBar className="h-11 w-11 shrink-0" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
                <SkeletonBar className="h-4 w-32" style={SKELETON_STYLE} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isLoading && (isError || !lines) && (
        <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E6BDB8]/60 bg-[#FDECEA] px-4 py-3">
          <div className="flex items-start gap-2.5">
            <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="text-sm leading-5 font-semibold text-[#b70011]">{t('profile.numbers.loadError')}</p>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="inline-flex min-h-10 items-center rounded-full bg-[#b70011] px-4 text-sm font-medium text-white hover:bg-[#dc2626]"
          >
            {t('profile.identity.retry')}
          </button>
        </div>
      )}

      {!isLoading && !isError && lines && lines.length === 0 && (
        <p className="mt-5 rounded-2xl border border-dashed border-[#E6BDB8] px-4 py-6 text-center text-sm leading-5 text-[#5c403c]">
          {t('profile.numbers.empty')}
        </p>
      )}

      {!isLoading && !isError && lines && lines.length > 0 && (
        <ul className="mt-5 divide-y divide-[#E6BDB8]/60 border-y border-[#E6BDB8]/60">
          {lines.map((line) => {
            const isActive = line.msisdn === activeMsisdn
            const masked = maskMsisdn(line.msisdn)
            return (
              <li key={line.msisdn}>
                <button
                  type="button"
                  aria-pressed={isActive}
                  aria-label={
                    isActive
                      ? t('profile.numbers.currentNumber', { msisdn: masked })
                      : t('profile.numbers.useNumber', { msisdn: masked })
                  }
                  onClick={() => dispatch(setActiveMsisdn(line.msisdn))}
                  className="flex min-h-16 w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:bg-[#FFF6F5]/70"
                >
                  <span className="flex min-w-0 items-center gap-4">
                    <span
                      className={cn(
                        'grid h-11 w-11 shrink-0 place-items-center rounded-full',
                        isActive ? 'bg-[#FFDAD6]' : 'bg-[#F1F2F8]',
                      )}
                    >
                      <img
                        src={isActive ? smartphonePrimary : simMuted}
                        alt=""
                        aria-hidden="true"
                        className="h-5 w-5"
                      />
                    </span>
                    <span className="text-base leading-6 font-semibold tracking-tight whitespace-nowrap text-[#141b2b] tabular-nums lg:text-lg">
                      {masked}
                    </span>
                  </span>
                  {isActive && (
                    <span className="inline-flex shrink-0 rounded-full bg-[#9CF2E8] px-3.5 py-1 text-xs leading-4 font-semibold text-[#00504a] lg:text-sm lg:leading-5">
                      {t('profile.numbers.active')}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Link
        to={ROUTES.buySim}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#b70011] px-6 text-sm leading-5 font-medium text-white transition-colors hover:bg-[#dc2626] sm:w-auto lg:text-base"
      >
        <img src={plusWhite} alt="" aria-hidden="true" className="h-5 w-5" />
        {t('profile.numbers.add')}
      </Link>
    </section>
  )
}