import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { SearchBar } from '@/components/molecules/SearchBar'
import { useGetPackagesQuery, useToggleFavoritePackageMutation } from '@/features/packages/api/packagesApi'
import { ComparisonTable } from '@/features/packages/components/ComparisonTable'
import { PackageCard } from '@/features/packages/components/PackageCard'
import { MAX_COMPARE, clearCompare, toggleCompare } from '@/features/packages/slices/compareSlice'

export default function PackageCatalogPage() {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useGetPackagesQuery()
  const [toggleFavorite] = useToggleFavoritePackageMutation()
  const dispatch = useAppDispatch()
  const compareIds = useAppSelector((state) => state.compare.ids)
  const [search, setSearch] = useState('')
  const [onlyFavorites, setOnlyFavorites] = useState(false)

  const all = data ?? []
  const keyword = search.trim().toLowerCase()
  const filtered = all.filter((pkg) => {
    const matchSearch = pkg.name.toLowerCase().includes(keyword) || pkg.description.toLowerCase().includes(keyword)
    return matchSearch && (!onlyFavorites || pkg.isFavorite)
  })
  const compared = all.filter((pkg) => compareIds.includes(pkg.id))

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('packages.title')}</h1>
          <p className="mt-1 text-sm text-slate-600">{t('packages.subtitle', { max: MAX_COMPARE })}</p>
        </div>
        <Badge tone="indigo" className="px-3 py-1.5 text-sm">
          {t('packages.compareBadge', { count: compareIds.length, max: MAX_COMPARE })}
        </Badge>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-56 flex-1">
          <SearchBar
            id="package-search"
            value={search}
            onChange={setSearch}
            placeholder={t('packages.searchPlaceholder')}
          />
        </div>
        <Button
          variant={onlyFavorites ? 'primary' : 'secondary'}
          aria-pressed={onlyFavorites}
          onClick={() => setOnlyFavorites((value) => !value)}
        >
          {t('packages.onlyFavorites')}
        </Button>
      </div>

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label={t('packages.loadingAria')}>
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="rounded-2xl border border-slate-200 bg-white p-5">
              <SkeletonBar className="h-5 w-2/3" />
              <SkeletonBar className="mt-3 h-8 w-1/2" />
              <SkeletonBar className="mt-4 h-9 w-full" />
            </div>
          ))}
        </div>
      )}

      {isError && (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <p className="font-semibold">{t('packages.loadError')}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
            {t('common.retry')}
          </Button>
        </div>
      )}

      {!isLoading && !isError && all.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          {t('packages.empty')}
        </p>
      )}

      {!isLoading && !isError && all.length > 0 && filtered.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          <p className="font-semibold text-slate-900">{t('packages.filterEmpty')}</p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            onClick={() => {
              setSearch('')
              setOnlyFavorites(false)
            }}
          >
            {t('packages.clearFilter')}
          </Button>
        </div>
      )}

      {!isLoading && !isError && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((pkg) => (
            <PackageCard
              key={pkg.id}
              pkg={pkg}
              isComparing={compareIds.includes(pkg.id)}
              onToggleFavorite={() => void toggleFavorite(pkg.id)}
              onToggleCompare={() => dispatch(toggleCompare(pkg.id))}
            />
          ))}
        </div>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900">{t('packages.comparisonTitle')}</h2>
          {compareIds.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => dispatch(clearCompare())}>
              {t('packages.clearCompare')}
            </Button>
          )}
        </div>
        <ComparisonTable packages={compared} />
      </section>
    </div>
  )
}
