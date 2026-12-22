import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'
import type { Package } from '../api/packagesApi'
import { formatCatalogPrice, packageDisplayName } from '../utils/packageDisplay'

type ComparisonTableProps = {
  packages: Package[]
  activePackageId?: string | null
}

export function ComparisonTable({ packages, activePackageId }: ComparisonTableProps) {
  const { t } = useTranslation()

  if (packages.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-[#E6BDB8] bg-white p-6 text-center text-sm leading-5 text-[#5c403c] lg:rounded-none lg:border-x-0 lg:border-t lg:bg-transparent lg:py-8">
        {t('packages.emptyCompare')}
      </p>
    )
  }

  const rows = [
    {
      label: t('packages.rows.quota'),
      render: (pkg: Package) => `${pkg.quotaGb}GB`,
    },
    {
      label: t('packages.rows.price'),
      render: (pkg: Package) => formatCatalogPrice(pkg.price),
    },
  ]

  return (
    <div className="overflow-x-auto rounded-[20px] border border-[#E6BDB8]/60 bg-white p-4 lg:overflow-visible lg:rounded-none lg:border-0 lg:border-t lg:bg-transparent lg:p-0">
      <table className="w-full min-w-[420px] text-left lg:min-w-0">
        <caption className="sr-only">{t('packages.compareCaption')}</caption>
        <thead>
          <tr className="border-b border-[#E6BDB8]/70">
            <th scope="col" className="py-3 pr-2 text-sm leading-5 font-semibold text-[#5c403c] lg:py-4">
              <span className="lg:hidden">{t('packages.criteria')}</span>
            </th>
            {packages.map((pkg) => (
              <th
                key={pkg.id}
                scope="col"
                className={cn(
                  'px-2 py-3 text-base leading-6 font-semibold text-[#141b2b] lg:py-4 lg:text-base',
                  pkg.id === activePackageId && 'text-[#b70011]',
                )}
              >
                {packageDisplayName(pkg.name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-[#E6BDB8]/70">
              <th scope="row" className="py-3 pr-2 text-sm leading-5 font-medium text-[#5c403c] lg:py-5 lg:text-base">
                {row.label}
              </th>
              {packages.map((pkg) => (
                <td
                  key={pkg.id}
                  className={cn(
                    'px-2 py-3 text-base leading-6 text-[#141b2b] tabular-nums lg:py-5',
                    pkg.id === activePackageId && 'font-semibold',
                  )}
                >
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
