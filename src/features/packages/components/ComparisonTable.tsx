import { useTranslation } from 'react-i18next'
import { formatGb, formatRupiah } from '@/utils/format'
import type { Package } from '../api/packagesApi'

export function ComparisonTable({ packages }: { packages: Package[] }) {
  const { t } = useTranslation()

  if (packages.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        {t('packages.emptyCompare')}
      </p>
    )
  }

  const rows = [
    { label: t('packages.rows.price'), render: (pkg: Package) => formatRupiah(pkg.price) },
    { label: t('packages.rows.quota'), render: (pkg: Package) => formatGb(pkg.quotaGb) },
    {
      label: t('packages.rows.validity'),
      render: (pkg: Package) => t('common.daysCount', { days: pkg.validityDays }),
    },
    { label: t('packages.rows.description'), render: (pkg: Package) => pkg.description },
  ]

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[520px] text-sm">
        <caption className="sr-only">{t('packages.compareCaption')}</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th scope="col" className="px-4 py-3 text-left text-xs font-bold tracking-wide text-slate-500 uppercase">
              {t('packages.criteria')}
            </th>
            {packages.map((pkg) => (
              <th key={pkg.id} scope="col" className="px-4 py-3 text-left text-sm font-bold text-slate-900">
                {pkg.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-slate-100 last:border-0">
              <th scope="row" className="px-4 py-3 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {row.label}
              </th>
              {packages.map((pkg) => (
                <td key={pkg.id} className="px-4 py-3 align-top text-slate-700">
                  {row.render(pkg)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
