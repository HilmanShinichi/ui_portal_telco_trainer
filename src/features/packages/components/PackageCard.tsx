import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/utils/cn'
import { formatGb, formatRupiah } from '@/utils/format'
import type { Package } from '../api/packagesApi'

type PackageCardProps = {
  pkg: Package
  isComparing: boolean
  onToggleCompare: () => void
  onToggleFavorite: () => void
}

export function PackageCard({ pkg, isComparing, onToggleCompare, onToggleFavorite }: PackageCardProps) {
  const { t } = useTranslation()

  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">{pkg.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{pkg.description}</p>
        </div>
        <button
          type="button"
          onClick={onToggleFavorite}
          aria-pressed={pkg.isFavorite}
          aria-label={
            pkg.isFavorite
              ? t('packages.card.removeFavoriteAria', { name: pkg.name })
              : t('packages.card.addFavoriteAria', { name: pkg.name })
          }
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-xl border transition-colors',
            pkg.isFavorite
              ? 'border-amber-300 bg-amber-50 text-amber-600'
              : 'border-slate-200 text-slate-400 hover:bg-slate-100 hover:text-slate-600',
          )}
        >
          <Icon name="star" className="size-5" fill={pkg.isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-2">
        <p className="text-2xl font-extrabold text-sky-700">{formatRupiah(pkg.price)}</p>
        <span className="pb-1 text-xs text-slate-500">
          {t('packages.card.priceSuffix', { days: pkg.validityDays })}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Badge tone="teal">{t('packages.card.quotaBadge', { quota: formatGb(pkg.quotaGb) })}</Badge>
        {pkg.isFavorite && <Badge tone="amber">{t('packages.card.favorite')}</Badge>}
      </div>

      <div className="mt-auto pt-5">
        <Button variant={isComparing ? 'subtle' : 'secondary'} size="sm" onClick={onToggleCompare} className="w-full">
          {isComparing ? t('packages.card.comparing') : t('packages.card.compare')}
        </Button>
      </div>
    </article>
  )
}
