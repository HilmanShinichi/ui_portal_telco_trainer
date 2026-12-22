import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/atoms/Icon'
import { cn } from '@/utils/cn'
import type { Package } from '../api/packagesApi'
import { formatCatalogPrice, packageDisplayName } from '../utils/packageDisplay'

type PackageCardProps = {
  pkg: Package
  isActive: boolean
  /** Sudah aktif tapi bukan yang ditampilkan sebagai featured (mis. paket lama setelah beli paket baru). */
  isPurchased?: boolean
  isComparing: boolean
  onToggleCompare: () => void
  onToggleFavorite: () => void
  onBuy: () => void
}

export function PackageCard({
  pkg,
  isActive,
  isPurchased = false,
  isComparing,
  onToggleCompare,
  onToggleFavorite,
  onBuy,
}: PackageCardProps) {
  const { t } = useTranslation()
  const displayName = packageDisplayName(pkg.name)
  const quotaLabel = `${pkg.quotaGb}GB`

  return (
    <article
      className={cn(
        'relative flex h-full flex-col rounded-[28px] border border-[#E6BDB8]/60 bg-white p-5 shadow-[0_20px_40px_-12px_rgba(17,24,39,0.07),0_6px_16px_-4px_rgba(17,24,39,0.04)] sm:p-6 lg:p-8',
        isActive &&
          'z-10 order-first border-2 border-[#dc2626] shadow-[0_28px_56px_-14px_rgba(153,27,27,0.16),0_10px_24px_-6px_rgba(17,24,39,0.06)] lg:order-none lg:-translate-y-10 lg:rounded-[32px] lg:p-9',
      )}
    >
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-pressed={pkg.isFavorite}
        aria-label={
          pkg.isFavorite
            ? t('packages.card.removeFavoriteAria', { name: displayName })
            : t('packages.card.addFavoriteAria', { name: displayName })
        }
        className={cn(
          'absolute top-4 right-4 grid size-10 place-items-center rounded-full border transition-colors lg:top-5 lg:right-5',
          pkg.isFavorite
            ? 'border-amber-300 bg-amber-50 text-amber-600'
            : 'border-[#E6BDB8]/70 bg-white text-[#916f6b] hover:bg-[#FFF6F5] hover:text-[#b70011]',
        )}
      >
        <Icon name="star" className="size-5" fill={pkg.isFavorite ? 'currentColor' : 'none'} />
      </button>

      <div className="flex items-start justify-between gap-3 pr-10 lg:block lg:pr-0">
        <div className="min-w-0">
          {isActive && (
            <span className="mb-2 inline-flex items-center rounded-full border border-[#0f766e]/30 bg-[#0f766e]/10 px-3 py-1 text-xs leading-4 font-medium text-[#0f766e] lg:mb-4 lg:px-3.5 lg:py-1.5 lg:text-sm lg:font-medium">
              {t('packages.activeBadge')}
            </span>
          )}
          <h3
            className={cn(
              'text-lg leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[20px] lg:leading-7',
              isActive && 'lg:text-[24px] lg:leading-8',
            )}
          >
            {displayName}
          </h3>
        </div>
        <p
          className={cn(
            'shrink-0 text-[24px] leading-8 font-bold tracking-tight text-[#141b2b] tabular-nums lg:mt-4 lg:text-[40px] lg:leading-[48px]',
            isActive && 'text-[#b70011] lg:text-[#141b2b]',
          )}
        >
          {quotaLabel}
        </p>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-[#E6BDB8]/40 pt-3 lg:mt-2 lg:block lg:border-t-0 lg:pt-0">
        <span className="text-sm leading-5 text-[#5c403c] lg:hidden">
          {t('packages.priceLabel')}
        </span>
        <p className="text-lg leading-7 font-bold text-[#141b2b] tabular-nums lg:mt-2 lg:text-[24px] lg:leading-8 lg:font-semibold lg:text-[#b70011]">
          {formatCatalogPrice(pkg.price)}
        </p>
      </div>

      <div
        className={cn(
          'mt-auto pt-4 lg:space-y-4 lg:pt-8',
          isActive ? 'flex flex-col gap-3 pt-4' : 'flex items-center justify-between gap-3 lg:flex-col lg:items-stretch',
        )}
      >
        <label
          className={cn(
            'inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm leading-5 font-medium text-[#141b2b] select-none lg:gap-3 lg:text-[#475569]',
            !isActive && 'order-1 lg:order-2',
            isActive && 'order-2 lg:order-2',
          )}
        >
          <input
            type="checkbox"
            data-compare={pkg.id}
            checked={isComparing}
            onChange={onToggleCompare}
            aria-label={t('packages.compareLabel')}
            className="size-[18px] shrink-0 rounded border-[#E6BDB8] accent-[#b70011]"
          />
          <span>{t('packages.compareLabel')}</span>
        </label>

        {isActive || isPurchased ? (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="order-1 inline-flex min-h-[48px] w-full cursor-not-allowed items-center justify-center rounded-xl border border-[#E6BDB8]/60 bg-[#e9edff] text-sm leading-5 font-semibold text-[#475569] lg:order-1"
          >
            {t('packages.activePackage')}
          </button>
        ) : (
          <button
            type="button"
            onClick={onBuy}
            className="order-2 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] active:scale-[0.98] lg:order-1 lg:w-full"
          >
            {t('packages.buyPackage')}
          </button>
        )}
      </div>
    </article>
  )
}
