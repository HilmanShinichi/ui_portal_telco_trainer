import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { useGetPackagesQuery } from '@/features/packages/api/packagesApi'
import { cn } from '@/utils/cn'
import { formatMsisdn, formatRupiah } from '@/utils/format'
import { useGetNumbersQuery } from '../api/simApi'

type NumberPackagePickerProps = {
  msisdn: string | null
  packageId: string | null
  onChange: (value: { msisdn: string; packageId: string }) => void
}

export function NumberPackagePicker({ msisdn, packageId, onChange }: NumberPackagePickerProps) {
  const { t } = useTranslation()
  const numbersQuery = useGetNumbersQuery()
  const packagesQuery = useGetPackagesQuery()
  const [number, setNumber] = useState(msisdn ?? '')
  const [pkg, setPkg] = useState(packageId ?? '')

  const isLoading = numbersQuery.isLoading || packagesQuery.isLoading

  if (isLoading) {
    return (
      <div className="space-y-3" aria-label={t('sim.number.loadingAria')}>
        <SkeletonBar className="h-14 w-full" />
        <SkeletonBar className="h-14 w-full" />
        <SkeletonBar className="h-24 w-full" />
      </div>
    )
  }

  if (numbersQuery.isError || packagesQuery.isError) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        <p className="font-semibold">{t('sim.number.loadError')}</p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-3"
          onClick={() => {
            if (numbersQuery.isError) void numbersQuery.refetch()
            if (packagesQuery.isError) void packagesQuery.refetch()
          }}
        >
          {t('common.retry')}
        </Button>
      </div>
    )
  }

  const numbers = numbersQuery.data ?? []
  const packages = packagesQuery.data ?? []

  const selectNumber = (value: string) => {
    setNumber(value)
    if (pkg) onChange({ msisdn: value, packageId: pkg })
  }

  const selectPackage = (value: string) => {
    setPkg(value)
    if (number) onChange({ msisdn: number, packageId: value })
  }

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-bold text-slate-800">{t('sim.number.numberLegend')}</legend>
        <div role="radiogroup" aria-label={t('sim.number.numberAria')} className="mt-2 grid gap-2 sm:grid-cols-3">
          {numbers.map((item) => {
            const selected = number === item.msisdn
            return (
              <button
                key={item.msisdn}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => selectNumber(item.msisdn)}
                className={cn(
                  'min-h-12 rounded-xl border px-3 font-mono text-sm font-semibold transition-colors',
                  selected
                    ? 'border-sky-700 bg-sky-50 text-sky-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                )}
              >
                {formatMsisdn(item.msisdn)}
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-bold text-slate-800">{t('sim.number.packageLegend')}</legend>
        <div role="radiogroup" aria-label={t('sim.number.packageAria')} className="mt-2 space-y-2">
          {packages.map((item) => {
            const selected = pkg === item.id
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => selectPackage(item.id)}
                className={cn(
                  'flex w-full items-center justify-between gap-3 rounded-xl border-2 px-4 py-3 text-left transition-colors',
                  selected ? 'border-sky-700 bg-sky-50' : 'border-slate-200 bg-white hover:bg-slate-50',
                )}
              >
                <span>
                  <span className="block text-sm font-bold text-slate-900">{item.name}</span>
                  <span className="block text-xs text-slate-500">
                    {t('common.gbDays', { quota: item.quotaGb, days: item.validityDays })}
                  </span>
                </span>
                <span className="flex items-center gap-2 text-sm font-bold text-sky-800">
                  {formatRupiah(item.price)}
                  {selected && <Icon name="check" className="size-4" />}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {!number || !pkg ? <p className="text-xs text-slate-500">{t('sim.number.incomplete')}</p> : null}
    </div>
  )
}
