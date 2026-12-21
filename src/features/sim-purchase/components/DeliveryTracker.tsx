import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { cn } from '@/utils/cn'
import { useTrackShipmentQuery } from '../api/simApi'

export function DeliveryTracker({ orderId }: { orderId: string }) {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useTrackShipmentQuery(orderId)

  if (isLoading) {
    return (
      <div className="space-y-3" aria-label={t('sim.tracking.loadingAria')}>
        <SkeletonBar className="h-8 w-56" />
        <SkeletonBar className="h-14 w-full" />
        <SkeletonBar className="h-14 w-full" />
        <SkeletonBar className="h-14 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        <p className="font-semibold">{t('sim.tracking.loadError')}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-bold text-slate-900">
          {t('sim.tracking.title')} <span className="font-mono text-sm text-slate-500">{data.orderId}</span>
        </h3>
        <Badge tone={data.resi.startsWith('JNE') ? 'amber' : 'teal'}>
          {data.resi.startsWith('JNE') ? t('sim.tracking.resi') : t('sim.tracking.esimCode')}: {data.resi}
        </Badge>
      </div>

      <ol className="mt-4 space-y-0">
        {data.steps.map((step, index) => {
          const isLast = index === data.steps.length - 1
          return (
            <li key={step.label} className="relative flex gap-3 pb-5 last:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-6 left-[9px] h-full w-0.5',
                    step.status === 'done' ? 'bg-emerald-400' : 'bg-slate-200',
                  )}
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'relative z-10 mt-1.5 size-5 shrink-0 rounded-full border-2',
                  step.status === 'done' && 'border-emerald-500 bg-emerald-500',
                  step.status === 'current' && 'border-sky-700 bg-white ring-4 ring-sky-100',
                  step.status === 'todo' && 'border-slate-300 bg-white',
                )}
              />
              <div>
                <p
                  className={cn(
                    'text-sm font-semibold',
                    step.status === 'current'
                      ? 'text-sky-800'
                      : step.status === 'todo'
                        ? 'text-slate-400'
                        : 'text-slate-800',
                  )}
                >
                  {step.label}
                  {step.status === 'current' && (
                    <span className="ml-2 text-xs font-bold text-sky-700">{t('sim.tracking.current')}</span>
                  )}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
