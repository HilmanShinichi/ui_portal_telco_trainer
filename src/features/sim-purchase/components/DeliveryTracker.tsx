import { useTranslation } from 'react-i18next'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { cn } from '@/utils/cn'
import { useTrackShipmentQuery } from '../api/simApi'

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

export function DeliveryTracker({ orderId }: { orderId: string }) {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useTrackShipmentQuery(orderId)

  if (isLoading) {
    return (
      <div className="space-y-3" aria-label={t('sim.tracking.loadingAria')}>
        <SkeletonBar className="h-8 w-56" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
        <SkeletonBar className="h-14 w-full" style={{ ...SKELETON_STYLE, borderRadius: 16 }} />
        <SkeletonBar className="h-14 w-full" style={{ ...SKELETON_STYLE, borderRadius: 16 }} />
        <SkeletonBar className="h-14 w-full" style={{ ...SKELETON_STYLE, borderRadius: 16 }} />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-2xl border border-[#E6BDB8]/60 bg-[#FDECEA] p-5">
        <div className="flex items-start gap-3">
          <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-5 font-semibold text-[#b70011]">{t('sim.tracking.loadError')}</p>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[#b70011] px-5 text-sm font-medium text-white hover:bg-[#dc2626]"
        >
          {t('sim.availability.retry')}
        </button>
      </div>
    )
  }

  const isPhysical = data.resi.startsWith('JNE')

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-base leading-6 font-bold text-[#141b2b] lg:text-lg lg:leading-7">
          {t('sim.tracking.title')}{' '}
          <span className="text-sm leading-5 font-medium text-[#5c403c] tabular-nums">{data.orderId}</span>
        </h3>
        <span
          className={cn(
            'inline-flex rounded-full px-3 py-1 text-xs leading-4 font-semibold lg:text-sm lg:leading-5',
            isPhysical ? 'bg-[#FFF1D6] text-[#7a4a00]' : 'bg-[#9CF2E8] text-[#00504a]',
          )}
        >
          {isPhysical ? t('sim.tracking.resi') : t('sim.tracking.esimCode')}: {data.resi}
        </span>
      </div>

      <ol className="mt-5">
        {data.steps.map((step, index) => {
          const isLast = index === data.steps.length - 1
          return (
            <li key={step.label} className="relative flex gap-3 pb-5 last:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-6 left-[9px] h-full w-0.5',
                    step.status === 'done' ? 'bg-[#00665e]/40' : 'bg-[#E6BDB8]/70',
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 mt-1.5 h-5 w-5 shrink-0 rounded-full border-2',
                  step.status === 'done' && 'border-[#00665e] bg-[#00665e]',
                  step.status === 'current' && 'border-[#b70011] bg-white ring-4 ring-[#FFDAD6]',
                  step.status === 'todo' && 'border-[#E6BDB8] bg-white',
                )}
              />
              <p
                className={cn(
                  'text-sm leading-5 lg:text-base lg:leading-6',
                  step.status === 'current'
                    ? 'font-bold text-[#141b2b]'
                    : step.status === 'todo'
                      ? 'text-[#8a6d68]'
                      : 'font-medium text-[#141b2b]',
                )}
              >
                {step.label}
                {step.status === 'current' && (
                  <span className="ml-2 text-xs leading-4 font-semibold text-[#b70011]">
                    {t('sim.tracking.current')}
                  </span>
                )}
              </p>
            </li>
          )
        })}
      </ol>
    </div>
  )
}