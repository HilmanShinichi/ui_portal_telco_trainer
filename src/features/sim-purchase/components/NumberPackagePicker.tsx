import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import checkCircleTeal from '@/assets/svg/icons/check-circle-teal.svg'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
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

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

export function NumberPackagePicker({ msisdn, packageId, onChange }: NumberPackagePickerProps) {
  const { t } = useTranslation()
  const numbersQuery = useGetNumbersQuery()
  const packagesQuery = useGetPackagesQuery()
  const [number, setNumber] = useState(msisdn ?? '')
  const [pkg, setPkg] = useState(packageId ?? '')

  const isLoading = numbersQuery.isLoading || packagesQuery.isLoading

  if (isLoading) {
    return (
      <div className="space-y-4" aria-label={t('sim.number.loadingAria')}>
        <SkeletonBar className="h-14 w-full" style={{ ...SKELETON_STYLE, borderRadius: 16 }} />
        <SkeletonBar className="h-14 w-full" style={{ ...SKELETON_STYLE, borderRadius: 16 }} />
        <SkeletonBar className="h-24 w-full" style={{ ...SKELETON_STYLE, borderRadius: 16 }} />
      </div>
    )
  }

  if (numbersQuery.isError || packagesQuery.isError) {
    return (
      <div role="alert" className="rounded-2xl border border-[#E6BDB8]/60 bg-[#FDECEA] p-5">
        <div className="flex items-start gap-3">
          <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm leading-5 font-semibold text-[#b70011]">{t('sim.number.loadError')}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (numbersQuery.isError) void numbersQuery.refetch()
            if (packagesQuery.isError) void packagesQuery.refetch()
          }}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-full bg-[#b70011] px-5 text-sm font-medium text-white hover:bg-[#dc2626]"
        >
          {t('sim.availability.retry')}
        </button>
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
    <div className="space-y-7">
      <fieldset>
        <legend className="text-base leading-6 font-bold text-[#141b2b]">{t('sim.number.numberLegend')}</legend>
        <div role="radiogroup" aria-label={t('sim.number.numberAria')} className="mt-3 grid gap-2.5 sm:grid-cols-3">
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
                  'min-h-12 rounded-xl border-2 px-3 text-sm font-semibold tracking-tight transition-colors tabular-nums',
                  selected
                    ? 'border-[#b70011] bg-[#FFF6F5] text-[#141b2b]'
                    : 'border-[#E6BDB8] bg-white text-[#5c403c] hover:border-[#b70011]/50',
                )}
              >
                {formatMsisdn(item.msisdn)}
              </button>
            )
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-base leading-6 font-bold text-[#141b2b]">{t('sim.number.packageLegend')}</legend>
        <div role="radiogroup" aria-label={t('sim.number.packageAria')} className="mt-3 space-y-2.5">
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
                  'flex w-full items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-colors',
                  selected
                    ? 'border-[#b70011] bg-[#FFF6F5]'
                    : 'border-[#E6BDB8] bg-white hover:border-[#b70011]/50',
                )}
              >
                <span className="min-w-0">
                  <span className="block text-sm leading-5 font-bold text-[#141b2b] lg:text-base lg:leading-6">
                    {item.name}
                  </span>
                  <span className="block text-xs leading-4 text-[#5c403c] lg:text-sm lg:leading-5">
                    {t('common.gbDays', { quota: item.quotaGb, days: item.validityDays })}
                  </span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-sm leading-5 font-bold text-[#b70011] tabular-nums lg:text-base">
                  {formatRupiah(item.price)}
                  {selected && <img src={checkCircleTeal} alt="" aria-hidden="true" className="h-5 w-5" />}
                </span>
              </button>
            )
          })}
        </div>
      </fieldset>

      {!number || !pkg ? (
        <p className="text-sm leading-5 text-[#5c403c]">{t('sim.number.incomplete')}</p>
      ) : null}
    </div>
  )
}