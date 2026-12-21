import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { LanguageSwitcher } from '@/components/molecules/LanguageSwitcher'
import { APP_NAME, ROUTES } from '@/constants/routes'
import { useGetPackagesQuery, type Package } from '@/features/packages/api/packagesApi'
import { cn } from '@/utils/cn'
import { formatRupiah } from '@/utils/format'

type FeatureIconName = 'packages' | 'wallet' | 'voucher' | 'family' | 'profile'

type FeatureItem = {
  icon: FeatureIconName
  titleKey: string
  descriptionKey?: string
  widthClass: string
}

const FEATURE_ITEMS: FeatureItem[] = [
  {
    icon: 'packages',
    titleKey: 'landing.features.items.packagesTitle',
    widthClass: 'lg:w-[88%]',
  },
  {
    icon: 'wallet',
    titleKey: 'landing.features.items.walletTitle',
    descriptionKey: 'landing.features.items.walletDescription',
    widthClass: 'lg:ml-auto lg:w-[94%]',
  },
  {
    icon: 'voucher',
    titleKey: 'landing.features.items.voucherTitle',
    widthClass: 'lg:w-[78%]',
  },
  {
    icon: 'family',
    titleKey: 'landing.features.items.familyTitle',
    descriptionKey: 'landing.features.items.familyDescription',
    widthClass: 'lg:ml-auto lg:w-[96%]',
  },
  {
    icon: 'profile',
    titleKey: 'landing.features.items.profileTitle',
    descriptionKey: 'landing.features.items.profileDescription',
    widthClass: 'lg:w-[86%]',
  },
]

const SIM_STEPS = [
  'landing.sim.steps.type',
  'landing.sim.steps.number',
  'landing.sim.steps.address',
  'landing.sim.steps.checkout',
  'landing.sim.steps.tracking',
  'landing.sim.steps.activation',
]

const SIM_OPTIONS = [
  {
    icon: 'physical',
    titleKey: 'landing.sim.physical.title',
    descriptionKey: 'landing.sim.physical.description',
  },
  {
    icon: 'esim',
    titleKey: 'landing.sim.esim.title',
    descriptionKey: 'landing.sim.esim.description',
  },
] as const

const FAMILY_MEMBERS = [
  {
    msisdn: '0812••••7890',
    quota: '40 GB',
    width: '40%',
    valueClass: 'text-[#141b2b] lg:text-[#991B1B]',
    barClass: 'bg-[#b70011] lg:bg-[#991B1B]',
  },
  {
    msisdn: '0813••••1234',
    quota: '35 GB',
    width: '35%',
    valueClass: 'text-[#141b2b] lg:text-[#DC2626]',
    barClass: 'bg-[#DC2626]',
  },
  {
    msisdn: '0857••••9876',
    quota: '25 GB',
    width: '25%',
    valueClass: 'text-[#141b2b] lg:text-[#111827]',
    barClass: 'bg-[#b02d29] lg:bg-[#B45309]',
  },
] as const

function compactRupiah(value: number): string {
  return formatRupiah(value).replace(/\s+/g, '')
}

function MobileDashboardPreview() {
  const { t } = useTranslation()

  return (
    <section className="relative z-20 -mt-12 px-4 pb-10 lg:hidden">
      <div className="rounded-[28px] border border-[#E6BDB8]/40 bg-white p-5 shadow-[0_16px_36px_-8px_rgba(153,27,27,0.14),0_6px_14px_-4px_rgba(17,24,39,0.06)]">
        <p className="mb-3 text-xs text-slate-500">{t('landing.preview.label')}</p>

        <div className="flex items-center justify-between gap-3 border-b border-[#E6BDB8]/30 pb-4">
          <div className="flex items-center gap-3">
            <svg aria-hidden="true" className="h-12 w-12 shrink-0" viewBox="0 0 48 48" fill="none">
              <circle cx="24" cy="24" fill="#FFF5F5" r="24" />
              <path d="M10 42c1.5-7 7-11 14-11s12.5 4 14 11" fill="#DC2626" />
              <circle cx="24" cy="20" fill="#FDBA74" r="7" />
              <path d="M17 19c0-4 3-7 7-7s7 3 7 7c-2-1.5-4.5-2-7-2s-5 .5-7 2z" fill="#111827" />
            </svg>
            <div>
              <p className="text-base leading-6 font-semibold text-[#141b2b] tabular-nums">
                {t('landing.preview.msisdn')}
              </p>
              <span className="mt-1 inline-flex items-center rounded-[12px] bg-[#FFDAD6]/50 px-2.5 py-0.5 text-[11px] leading-4 font-medium text-[#93000B]">
                {t('landing.preview.remainingDays')}
              </span>
            </div>
          </div>

          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            <svg aria-hidden="true" className="h-14 w-14 -rotate-90" viewBox="0 0 56 56" fill="none">
              <circle cx="28" cy="28" fill="none" r="22" stroke="#FFE4E6" strokeWidth="5" />
              <circle
                cx="28"
                cy="28"
                fill="none"
                r="22"
                stroke="#991B1B"
                strokeDasharray="138.2"
                strokeDashoffset="40"
                strokeLinecap="round"
                strokeWidth="5"
              />
            </svg>
            <span className="absolute text-[11px] leading-4 font-semibold text-[#b70011]">
              {t('landing.preview.quotaPercent')}
            </span>
          </div>
        </div>

        <div className="border-b border-[#E6BDB8]/30 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-[40px] leading-[48px] font-bold tracking-[-0.02em] text-[#141b2b] tabular-nums">
              {t('landing.preview.quotaValue')}
            </span>
            <span className="text-sm leading-5 text-[#5c403c]">{t('landing.preview.quotaOf')}</span>
          </div>
        </div>

        <div className="space-y-3 pt-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm leading-5 text-[#5c403c]">{t('landing.preview.walletBalanceLabel')}</span>
            <span className="text-base leading-6 font-semibold text-[#141b2b] tabular-nums">
              {t('landing.preview.walletBalanceValue')}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm leading-5 text-[#5c403c]">{t('landing.preview.activePackageLabel')}</span>
            <div className="flex items-center gap-2">
              <span className="text-base leading-6 font-semibold text-[#141b2b]">
                {t('landing.preview.activePackageName')}
              </span>
              <span className="rounded-[12px] bg-[#9CF2E8] px-2.5 py-0.5 text-[11px] leading-4 font-semibold text-[#00504A]">
                {t('landing.preview.activePackageStatus')}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DesktopDashboardPreview() {
  const { t } = useTranslation()

  return (
    <div className="relative w-full max-w-[490px] rotate-[1.5deg] rounded-[28px] border border-[#E2E8F0] bg-white p-7 shadow-[0_24px_48px_-12px_rgba(17,24,39,0.14),0_8px_20px_-6px_rgba(153,27,27,0.10)]">
      <div className="absolute -top-4 -left-4 rounded-full bg-[#111827] px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_28px_-8px_rgba(17,24,39,0.12)]">
        {t('landing.preview.label')}
      </div>
      <div className="absolute -right-3 -bottom-4 rounded-full border border-[#FECACA] bg-[#FFF5F5] px-4 py-2 text-[13px] font-semibold text-[#991B1B] shadow-[0_12px_28px_-8px_rgba(17,24,39,0.12)]">
        {t('landing.preview.remainingDays')}
      </div>

      <div className="flex items-center justify-between gap-4 border-b border-[#E2E8F0] pt-2 pb-5">
        <div className="flex items-center gap-3.5">
          <svg
            role="img"
            aria-label={t('landing.preview.avatarAria')}
            className="h-12 w-12 shrink-0"
            viewBox="0 0 48 48"
            fill="none"
          >
            <circle cx="24" cy="24" fill="#FFF5F5" r="24" />
            <circle cx="24" cy="18" fill="#111827" r="7" />
            <path d="M11 41C11 33.82 16.82 28 24 28C31.18 28 37 33.82 37 41" fill="#DC2626" />
            <path
              d="M20 28.5L24 33L28 28.5"
              stroke="#FFFFFF"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
          <p className="text-base leading-6 font-semibold text-[#111827]">{t('landing.preview.msisdn')}</p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F766E] px-3 py-1 text-xs font-semibold text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          {t('landing.preview.active')}
        </span>
      </div>

      <div className="flex items-center justify-between gap-6 py-6">
        <div>
          <p className="text-[44px] leading-[48px] font-extrabold tracking-tight text-[#111827] tabular-nums">
            {t('landing.preview.quotaValue')}
          </p>
          <p className="mt-1 text-sm leading-5 text-[#475569]">{t('landing.preview.quotaOf')}</p>
        </div>
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
          <svg aria-hidden="true" className="h-24 w-24 -rotate-90" viewBox="0 0 96 96" fill="none">
            <circle cx="48" cy="48" fill="none" r="38" stroke="#FFF5F5" strokeWidth="10" />
            <circle
              cx="48"
              cy="48"
              fill="none"
              r="38"
              stroke="#DC2626"
              strokeDasharray="238.76"
              strokeDashoffset="69.2"
              strokeLinecap="round"
              strokeWidth="10"
            />
          </svg>
          <span className="absolute text-sm font-bold text-[#991B1B] tabular-nums">
            {t('landing.preview.quotaPercent')}
          </span>
        </div>
      </div>

      <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
        <div className="flex items-center justify-between rounded-[16px] bg-[#FFF5F5] px-3.5 py-2">
          <span className="text-sm leading-5 text-[#475569]">{t('landing.preview.walletBalanceLabel')}</span>
          <span className="text-base leading-6 font-semibold text-[#111827] tabular-nums">
            {t('landing.preview.walletBalanceValue')}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-[16px] border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2">
          <span className="text-sm leading-5 text-[#475569]">{t('landing.preview.activePackageLabel')}</span>
          <div className="flex items-center gap-2">
            <span className="text-base leading-6 font-semibold text-[#111827]">
              {t('landing.preview.activePackageName')}
            </span>
            <span className="rounded-full bg-[#0F766E] px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {t('landing.preview.activePackageStatus')}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function FeatureGlyph({ name }: { name: FeatureIconName }) {
  const svgProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true,
    className: 'h-5 w-5 lg:h-6 lg:w-6',
  } as const

  switch (name) {
    case 'packages':
      return (
        <svg {...svgProps}>
          <rect x="4" y="5" width="7" height="14" rx="2" stroke="#991B1B" strokeWidth="2" />
          <rect x="13" y="5" width="7" height="14" rx="2" stroke="#DC2626" strokeWidth="2" />
        </svg>
      )
    case 'wallet':
      return (
        <svg {...svgProps}>
          <rect x="3" y="6" width="18" height="12" rx="3" stroke="#991B1B" strokeWidth="2" />
          <path d="M3 10H21" stroke="#DC2626" strokeWidth="2" />
        </svg>
      )
    case 'voucher':
      return (
        <svg {...svgProps}>
          <path
            d="M4 9C4 7.895 4.895 7 6 7H18C19.105 7 20 7.895 20 9V10.5C18.895 10.5 18 11.395 18 12.5C18 13.605 18.895 14.5 20 14.5V16C20 17.105 19.105 18 18 18H6C4.895 18 4 17.105 4 16V14.5C5.105 14.5 6 13.605 6 12.5C6 11.395 5.105 10.5 4 10.5V9Z"
            stroke="#991B1B"
            strokeWidth="2"
          />
        </svg>
      )
    case 'family':
      return (
        <svg {...svgProps}>
          <circle cx="9" cy="9" r="3" stroke="#991B1B" strokeWidth="2" />
          <circle cx="16" cy="10" r="2.5" stroke="#DC2626" strokeWidth="2" />
          <path
            d="M4 19C4 16.239 6.239 14 9 14C11.761 14 14 16.239 14 19"
            stroke="#991B1B"
            strokeLinecap="round"
            strokeWidth="2"
          />
        </svg>
      )
    case 'profile':
      return (
        <svg {...svgProps}>
          <rect x="4" y="6" width="16" height="12" rx="2.5" stroke="#991B1B" strokeWidth="2" />
          <circle cx="9.5" cy="12" r="2" stroke="#DC2626" strokeWidth="1.8" />
          <path d="M14 10.5H17.5M14 13.5H17.5" stroke="#991B1B" strokeLinecap="round" strokeWidth="1.8" />
        </svg>
      )
  }
}

function SimGlyph({ name }: { name: 'physical' | 'esim' }) {
  const svgProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true,
    className: 'h-5 w-5 lg:h-6 lg:w-6',
  } as const

  if (name === 'physical') {
    return (
      <svg {...svgProps}>
        <path d="M7 4H15L19 8V20H7V4Z" stroke="#991B1B" strokeLinejoin="round" strokeWidth="2" />
        <rect x="10" y="12" width="6" height="5" rx="1" stroke="#DC2626" strokeWidth="1.8" />
      </svg>
    )
  }

  return (
    <svg {...svgProps}>
      <rect x="4" y="4" width="6" height="6" rx="1" stroke="#991B1B" strokeWidth="2" />
      <rect x="14" y="4" width="6" height="6" rx="1" stroke="#991B1B" strokeWidth="2" />
      <rect x="4" y="14" width="6" height="6" rx="1" stroke="#991B1B" strokeWidth="2" />
      <path d="M14 14H17V17H14V14ZM17 17H20V20H17V17Z" fill="#DC2626" />
    </svg>
  )
}

function PackageShowcaseCard({
  pkg,
  featured,
  position,
}: {
  pkg: Package
  featured: boolean
  position: 'left' | 'right' | 'only'
}) {
  const { t } = useTranslation()

  return (
    <article
      className={cn(
        'flex w-full flex-col justify-between',
        featured
          ? 'landing-featured-card order-first rounded-[28px] border-2 border-[#b70011] bg-white p-6 text-[#141b2b] shadow-[0_16px_36px_-8px_rgba(153,27,27,0.14)] lg:order-none lg:z-10 lg:-mx-5 lg:min-h-[340px] lg:w-[380px] lg:-translate-y-4 lg:rounded-[32px] lg:border-0 lg:p-9 lg:text-white lg:shadow-[0_24px_48px_-12px_rgba(17,24,39,0.14),0_8px_20px_-6px_rgba(153,27,27,0.10)]'
          : cn(
              'rounded-[24px] border border-[#E6BDB8]/60 bg-white p-5 lg:min-h-[290px] lg:w-[330px] lg:rounded-[28px] lg:border-[#E2E8F0] lg:bg-[#FFF5F5] lg:p-8',
              position === 'left' && 'lg:pr-10',
              position === 'right' && 'lg:pl-10',
            ),
      )}
    >
      <div>
        {featured && (
          <span className="mb-4 inline-flex items-center rounded-full bg-[#FFDAD6] px-3 py-1 text-[11px] leading-4 font-semibold text-[#93000B] lg:mb-5 lg:bg-white/15 lg:px-3.5 lg:py-1.5 lg:text-xs lg:text-white">
            {t('landing.packages.currentBadge')}
          </span>
        )}
        <h3
          className={cn(
            'font-semibold text-[#141b2b] lg:text-[#111827]',
            featured
              ? 'text-[20px] leading-7 lg:text-[24px] lg:leading-8 lg:tracking-[-0.01em] lg:text-white'
              : 'text-base leading-6 lg:text-[20px] lg:leading-7 lg:tracking-[-0.005em]',
          )}
        >
          {pkg.name}
        </h3>
        <p
          className={cn(
            'font-semibold tabular-nums',
            featured
              ? 'mt-3 text-[32px] leading-10 text-[#b70011] lg:mt-5 lg:text-[42px] lg:leading-[48px] lg:font-extrabold lg:text-white'
              : 'mt-2 text-[24px] leading-8 text-[#141b2b] lg:mt-5 lg:text-[34px] lg:leading-[40px] lg:font-extrabold lg:text-[#111827]',
          )}
        >
          {compactRupiah(pkg.price)}
        </p>
      </div>

      <Link
        to={ROUTES.register}
        className={cn(
          'inline-flex w-full items-center justify-center transition-colors',
          featured
            ? 'mt-5 min-h-[52px] rounded-[20px] bg-[#b70011] text-base font-semibold text-white shadow-md hover:bg-[#DC2626] lg:mt-9 lg:min-h-[48px] lg:rounded-full lg:bg-white lg:text-[15px] lg:text-[#991B1B] lg:hover:bg-[#FFF5F5]'
            : 'mt-4 min-h-[44px] rounded-[18px] border border-[#916f6b] bg-white text-sm font-medium text-[#141b2b] hover:bg-[#FFDAD6]/30 lg:mt-8 lg:min-h-[48px] lg:rounded-full lg:border-[#CBD5E1] lg:text-[15px] lg:font-semibold lg:text-[#111827] lg:hover:border-[#991B1B] lg:hover:bg-white lg:hover:text-[#991B1B]',
        )}
      >
        {t('landing.packages.chooseAction')}
      </Link>
    </article>
  )
}

export default function LandingPage() {
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const { data: packages, isLoading, isError, refetch } = useGetPackagesQuery()

  const visiblePackages = packages?.slice(0, 3) ?? []
  const featuredPackage =
    visiblePackages.find((pkg) => pkg.id === 'pkg-02') ?? visiblePackages[1] ?? visiblePackages[0]
  const otherPackages = visiblePackages.filter((pkg) => pkg.id !== featuredPackage?.id)
  const showcasePackages = featuredPackage
    ? otherPackages.length > 0
      ? [otherPackages[0], featuredPackage, ...otherPackages.slice(1)]
      : [featuredPackage]
    : []

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="min-h-dvh overflow-x-hidden bg-white font-sans text-[#141b2b] antialiased selection:bg-[#991B1B] selection:text-white">
      <header className="sticky top-3 z-50 px-3 pt-3 min-[390px]:px-4 lg:fixed lg:top-5 lg:right-0 lg:left-0 lg:px-6 lg:pt-0">
        <nav
          aria-label={t('landing.nav.ariaLabel')}
          className="mx-auto flex max-w-[1280px] items-center justify-between gap-2 rounded-[28px] border border-[#E6BDB8]/40 bg-white/95 px-2 py-2 shadow-[0_10px_28px_-6px_rgba(17,24,39,0.12)] backdrop-blur lg:gap-4 lg:rounded-full lg:border-[#E2E8F0] lg:px-6 lg:py-2.5"
        >
          <Link
            to={ROUTES.landing}
            className="flex min-h-[44px] items-center gap-2.5 px-1 text-xs font-semibold tracking-tight whitespace-nowrap text-[#b70011] min-[390px]:px-2 lg:text-[20px] lg:font-bold lg:text-[#111827]"
          >
            <svg aria-hidden="true" className="hidden h-7 w-7 shrink-0 lg:block" viewBox="0 0 28 28" fill="none">
              <rect fill="#991B1B" height="28" rx="9" width="28" />
              <path
                d="M8 17.5C8 13.91 10.91 11 14.5 11C18.09 11 21 13.91 21 17.5"
                stroke="#FFFFFF"
                strokeLinecap="round"
                strokeWidth="2.4"
              />
              <circle cx="14.5" cy="18" fill="#FFFFFF" r="2.2" />
            </svg>
            <span>{APP_NAME}</span>
          </Link>

          <div className="hidden items-center gap-2 lg:flex">
            <a
              href="#paket"
              className="inline-flex min-h-[44px] items-center px-4 text-sm leading-5 font-medium text-[#475569] transition-colors hover:text-[#991B1B]"
            >
              {t('landing.nav.packages')}
            </a>
            <a
              href="#kuota-keluarga"
              className="inline-flex min-h-[44px] items-center px-4 text-sm leading-5 font-medium text-[#475569] transition-colors hover:text-[#991B1B]"
            >
              {t('landing.nav.familyQuota')}
            </a>
            <a
              href="#beli-sim"
              className="inline-flex min-h-[44px] items-center px-4 text-sm leading-5 font-medium text-[#475569] transition-colors hover:text-[#991B1B]"
            >
              {t('landing.nav.buySim')}
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-0.5 min-[390px]:gap-1 sm:gap-2.5">
            <LanguageSwitcher variant="landing" />
            <Link
              to={ROUTES.login}
              className="inline-flex min-h-[44px] items-center justify-center rounded-[22px] border border-[#E6BDB8] bg-white px-2.5 text-xs font-medium text-[#141b2b] transition-colors hover:bg-[#FFDAD6]/30 lg:rounded-full lg:border-[#CBD5E1] lg:px-5 lg:text-sm lg:font-medium lg:text-[#111827] lg:hover:bg-[#FFF5F5]"
            >
              {t('landing.login')}
            </Link>
            <Link
              to={ROUTES.register}
              className="hidden min-h-[44px] items-center justify-center rounded-full bg-[#991B1B] px-5 text-sm font-medium text-white transition-colors hover:bg-[#DC2626] lg:inline-flex"
            >
              {t('landing.register')}
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? t('landing.nav.closeMenu') : t('landing.nav.openMenu')}
              aria-controls="mobile-menu-drawer"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 rounded-[22px] bg-[#b70011] px-2.5 text-xs font-medium text-white transition-colors hover:bg-[#DC2626] lg:hidden"
            >
              <span>{t('landing.nav.menu')}</span>
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                {menuOpen ? <path d="M5 5l10 10M15 5 5 15" /> : <path d="M3 6h14M3 10h14M3 14h14" />}
              </svg>
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div
            id="mobile-menu-drawer"
            className="mt-2 rounded-[24px] border border-[#E6BDB8]/50 bg-white p-3 shadow-[0_16px_36px_-8px_rgba(153,27,27,0.14),0_6px_14px_-4px_rgba(17,24,39,0.06)] lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              <li>
                <a
                  href="#paket"
                  onClick={closeMenu}
                  className="flex min-h-[44px] items-center rounded-[16px] px-4 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:bg-[#FFDAD6]/40 hover:text-[#b70011]"
                >
                  {t('landing.nav.packages')}
                </a>
              </li>
              <li>
                <a
                  href="#kuota-keluarga"
                  onClick={closeMenu}
                  className="flex min-h-[44px] items-center rounded-[16px] px-4 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:bg-[#FFDAD6]/40 hover:text-[#b70011]"
                >
                  {t('landing.nav.familyQuota')}
                </a>
              </li>
              <li>
                <a
                  href="#beli-sim"
                  onClick={closeMenu}
                  className="flex min-h-[44px] items-center rounded-[16px] px-4 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:bg-[#FFDAD6]/40 hover:text-[#b70011]"
                >
                  {t('landing.nav.buySim')}
                </a>
              </li>
              <li>
                <Link
                  to={ROUTES.register}
                  onClick={closeMenu}
                  className="flex min-h-[44px] items-center rounded-[16px] bg-[#FFDAD6]/30 px-4 text-sm leading-5 font-semibold text-[#b70011] transition-colors hover:bg-[#FFDAD6]/50"
                >
                  {t('landing.register')}
                </Link>
              </li>
            </ul>
          </div>
        )}
      </header>

      <main>
        <section className="landing-hero-gradient relative -mt-[76px] overflow-hidden px-5 pt-[104px] pb-24 text-white lg:mt-0 lg:px-0 lg:pt-36 lg:pb-28">
          <div className="pointer-events-none absolute -top-10 -right-12 h-48 w-48 rounded-full bg-white/10 lg:-top-24 lg:right-auto lg:-left-24 lg:h-[420px] lg:w-[420px]" />
          <div className="pointer-events-none absolute top-36 -left-16 h-40 w-40 rounded-full bg-white/10 lg:top-32 lg:right-12 lg:left-auto lg:h-80 lg:w-80 lg:bg-[#FFF5F5]/20" />
          <div className="pointer-events-none absolute bottom-16 left-1/3 hidden h-[180px] w-[180px] rounded-full bg-white/10 lg:block" />

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-44 left-[44%] z-10 hidden h-[120px] w-[210px] lg:block"
            viewBox="0 0 210 120"
            fill="none"
          >
            <path
              d="M8 92 C 64 16, 138 16, 196 58"
              opacity="0.75"
              stroke="#FFFFFF"
              strokeDasharray="7 7"
              strokeLinecap="round"
              strokeWidth="2.5"
            />
            <path
              d="M188 48 L199 60 L184 63"
              opacity="0.75"
              stroke="#FFFFFF"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
            />
          </svg>

          <div className="relative z-10 mx-auto max-w-[1280px] lg:z-20 lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
            <div className="text-white lg:col-span-6">
              <h1 className="text-[28px] leading-9 font-bold tracking-[-0.02em] text-white sm:text-[44px] sm:leading-[1.1] sm:font-extrabold sm:tracking-[-0.025em] lg:text-[52px]">
                {t('landing.hero.title')}
              </h1>
              <p className="mt-4 text-base leading-6 text-[#FFF5F5]/95 lg:mt-6 lg:text-lg lg:leading-7 lg:text-[#FFF5F5]">
                {t('landing.hero.subtitle')}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3 lg:mt-9 lg:gap-4">
                <Link
                  to={ROUTES.register}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[24px] bg-white px-6 text-sm leading-5 font-semibold text-[#b70011] shadow-sm transition-colors hover:bg-[#FFF5F5] lg:min-h-[48px] lg:rounded-full lg:px-7 lg:text-[15px] lg:text-[#991B1B]"
                >
                  {t('landing.register')}
                </Link>
                <a
                  href="#paket"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-[24px] border border-white/50 bg-white/10 px-6 text-sm leading-5 font-medium text-white transition-colors hover:bg-white/20 lg:min-h-[48px] lg:rounded-full lg:border-white/60 lg:bg-transparent lg:px-7 lg:text-[15px] lg:font-semibold lg:hover:bg-white/10"
                >
                  {t('landing.hero.viewPackages')}
                </a>
              </div>
            </div>

            <div className="relative mt-12 hidden justify-center lg:col-span-6 lg:mt-0 lg:flex lg:justify-end">
              <DesktopDashboardPreview />
            </div>
          </div>

          <svg
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-14 w-full lg:hidden"
            viewBox="0 0 390 56"
            preserveAspectRatio="none"
          >
            <path d="M0,24 C95,58 230,-8 390,26 L390,56 L0,56 Z" fill="#FFFFFF" />
          </svg>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 hidden h-[96px] w-full md:h-[96px] lg:block"
            viewBox="0 0 1440 100"
            preserveAspectRatio="none"
          >
            <path d="M0 40 C 360 110, 1080 -10, 1440 55 L1440 100 L0 100 Z" fill="#FFFFFF" />
          </svg>
        </section>

        <MobileDashboardPreview />

        <section id="paket" className="scroll-mt-24 bg-white py-8 lg:scroll-mt-28 lg:py-24">
          <div className="mx-auto max-w-[1280px] px-4 lg:px-8">
            <div className="mx-auto mb-6 max-w-2xl lg:mb-16 lg:text-center">
              <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.01em] text-[#141b2b] lg:text-[40px] lg:leading-[48px] lg:font-bold lg:tracking-[-0.02em] lg:text-[#111827]">
                {t('landing.packages.title')}
              </h2>
              <p className="mt-1 text-sm leading-5 text-[#5c403c] lg:mt-3 lg:text-base lg:leading-6 lg:text-[#475569]">
                {t('landing.packages.subtitle')}
              </p>
            </div>

            {isLoading && (
              <div
                role="status"
                aria-label={t('landing.packages.loadingAria')}
                className="mx-auto grid max-w-[1080px] gap-4 lg:grid-cols-3"
              >
                {[0, 1, 2].map((item) => (
                  <div key={item} className="rounded-[24px] border border-[#E2E8F0] bg-white p-6 lg:p-8">
                    <SkeletonBar className="h-5 w-2/3" />
                    <SkeletonBar className="mt-4 h-9 w-1/2" />
                    <SkeletonBar className="mt-8 h-11 w-full rounded-full" />
                  </div>
                ))}
              </div>
            )}

            {isError && (
              <div
                role="alert"
                className="mx-auto max-w-[1080px] rounded-[24px] border border-[#FECACA] bg-[#FFF5F5] p-6 text-sm text-[#991B1B]"
              >
                <p className="font-semibold">{t('landing.packages.loadError')}</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#991B1B] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#DC2626]"
                >
                  {t('common.retry')}
                </button>
              </div>
            )}

            {!isLoading && !isError && showcasePackages.length === 0 && (
              <p className="mx-auto max-w-[1080px] rounded-[24px] border border-dashed border-[#E6BDB8] bg-[#FFF5F5]/50 p-8 text-center text-sm text-[#5c403c]">
                {t('landing.packages.empty')}
              </p>
            )}

            {!isLoading && !isError && showcasePackages.length > 0 && (
              <div className="mx-auto flex max-w-[1080px] flex-col items-center justify-center gap-4 lg:flex-row lg:gap-0">
                {showcasePackages.map((pkg) => {
                  const featured = pkg.id === featuredPackage?.id
                  const position =
                    showcasePackages.length === 1 ? 'only' : pkg.id === showcasePackages[0].id ? 'left' : 'right'
                  return <PackageShowcaseCard key={pkg.id} pkg={pkg} featured={featured} position={position} />
                })}
              </div>
            )}
          </div>
        </section>

        <section className="relative overflow-hidden bg-[#FFF5F5] px-4 py-10 lg:px-0 lg:py-24">
          <div className="mx-auto max-w-[1160px] lg:px-8">
            <div className="mb-6 max-w-xl lg:mb-14">
              <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.01em] text-[#141b2b] lg:text-[40px] lg:leading-[48px] lg:font-bold lg:tracking-[-0.02em] lg:text-[#111827]">
                {t('landing.features.title')}
              </h2>
            </div>

            <div className="divide-y divide-[#E6BDB8]/50 rounded-[28px] border border-[#E6BDB8]/40 bg-white px-5 py-2 lg:flex lg:flex-col lg:items-start lg:gap-4 lg:divide-y-0 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0">
              {FEATURE_ITEMS.map((item) => (
                <div
                  key={item.icon}
                  className={cn(
                    'flex items-center gap-4 py-4 lg:gap-5 lg:rounded-[24px] lg:border lg:border-[#E2E8F0] lg:bg-white lg:px-7 lg:py-5',
                    item.widthClass,
                  )}
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6]/60 text-[#b70011] lg:h-12 lg:w-12 lg:bg-[#FFF5F5]">
                    <FeatureGlyph name={item.icon} />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4 lg:gap-5">
                    <p className="text-base leading-6 font-semibold text-[#141b2b] lg:text-[20px] lg:leading-7 lg:tracking-[-0.005em]">
                      {t(item.titleKey)}
                    </p>
                    {item.descriptionKey && (
                      <p className="text-sm leading-5 text-[#5c403c] lg:leading-5 lg:text-[#475569]">
                        {t(item.descriptionKey)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="kuota-keluarga" className="scroll-mt-24 bg-white px-4 py-10 lg:scroll-mt-28 lg:px-0 lg:py-24">
          <div className="mx-auto max-w-[1160px] lg:px-8">
            <div className="mb-5 flex flex-col gap-1 lg:mb-12 lg:flex-row lg:items-end lg:justify-between lg:gap-4">
              <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.01em] text-[#141b2b] lg:text-[40px] lg:leading-[48px] lg:font-bold lg:tracking-[-0.02em] lg:text-[#111827]">
                {t('landing.family.title')}
              </h2>
              <span className="text-xs leading-4 text-[#5c403c] lg:inline-flex lg:items-center lg:rounded-full lg:border lg:border-[#FECACA] lg:bg-[#FFF5F5] lg:px-4 lg:py-1.5 lg:text-[13px] lg:leading-5 lg:font-semibold lg:text-[#991B1B]">
                {t('landing.family.badge')}
              </span>
            </div>

            <div className="grid grid-cols-1 items-center gap-10 rounded-[28px] border border-[#E6BDB8]/50 bg-white p-6 shadow-[0_16px_36px_-8px_rgba(153,27,27,0.14),0_6px_14px_-4px_rgba(17,24,39,0.06)] lg:grid-cols-12 lg:rounded-[32px] lg:border-[#E2E8F0] lg:bg-[#FFF5F5] lg:p-12 lg:shadow-none">
              <div className="flex flex-col items-center justify-center border-b border-[#E6BDB8]/30 pb-6 text-center lg:col-span-5 lg:rounded-[28px] lg:border lg:border-[#E2E8F0] lg:bg-white lg:p-8">
                <div className="relative flex h-36 w-36 items-center justify-center lg:h-52 lg:w-52">
                  <svg
                    aria-hidden="true"
                    className="h-36 w-36 -rotate-90 lg:h-52 lg:w-52"
                    viewBox="0 0 120 120"
                    fill="none"
                  >
                    <circle cx="60" cy="60" fill="none" r="50" stroke="#FFE4E6" strokeWidth="10" />
                    <circle
                      cx="60"
                      cy="60"
                      fill="none"
                      r="50"
                      stroke="#DC2626"
                      strokeDasharray="314.16"
                      strokeDashoffset="113"
                      strokeLinecap="round"
                      strokeWidth="10"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-[32px] leading-10 font-semibold tracking-[-0.015em] text-[#141b2b] tabular-nums lg:text-[40px] lg:leading-[44px] lg:font-extrabold">
                      {t('landing.family.total')}
                    </span>
                    <span className="mt-1 hidden text-sm leading-5 text-[#475569] lg:block">
                      {t('landing.family.remaining')}
                    </span>
                  </div>
                </div>
                <p className="mt-3 text-base leading-6 font-semibold text-[#b70011] lg:hidden">
                  {t('landing.family.remaining')}
                </p>
              </div>

              <div className="space-y-4 pt-5 lg:col-span-7 lg:space-y-5 lg:pt-0">
                {FAMILY_MEMBERS.map((member) => (
                  <div
                    key={member.msisdn}
                    className="lg:rounded-[24px] lg:border lg:border-[#E2E8F0] lg:bg-white lg:p-6"
                  >
                    <div className="mb-1.5 flex items-center justify-between text-sm leading-5 lg:mb-3 lg:text-base lg:leading-6 lg:font-semibold">
                      <span className="font-medium text-[#141b2b] tabular-nums lg:font-semibold">
                        {member.msisdn}
                      </span>
                      <span className={cn('font-semibold tabular-nums', member.valueClass)}>{member.quota}</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#FFDAD6]/50 lg:h-3 lg:bg-[#FFF5F5]">
                      <div
                        className={cn('h-full rounded-full', member.barClass)}
                        style={{ width: member.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="beli-sim" className="relative scroll-mt-24 overflow-hidden bg-[#FFF5F5] px-4 py-10 lg:scroll-mt-28 lg:px-0 lg:py-24">
          <div className="mx-auto max-w-[1160px] lg:px-8">
            <div className="mb-6 lg:mb-14">
              <h2 className="text-[24px] leading-8 font-semibold tracking-[-0.01em] text-[#141b2b] lg:text-[40px] lg:leading-[48px] lg:font-bold lg:tracking-[-0.02em] lg:text-[#111827]">
                {t('landing.sim.title')}
              </h2>
            </div>

            <div className="relative mb-8 lg:mb-10 lg:rounded-[32px] lg:border lg:border-[#E2E8F0] lg:bg-white lg:p-8 xl:p-12">
              <svg
                aria-hidden="true"
                className="absolute top-3 bottom-3 left-2 h-[calc(100%-24px)] w-4 text-[#b70011]/40 lg:hidden"
                viewBox="0 0 16 240"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M8 0 C14 40, 2 80, 8 120 C14 160, 2 200, 8 240"
                  stroke="currentColor"
                  strokeDasharray="5 5"
                  strokeWidth="2"
                />
              </svg>

              <svg
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-12 top-1/2 hidden h-32 w-[calc(100%-6rem)] -translate-y-1/2 lg:block"
                viewBox="0 0 1000 120"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M 40 30 Q 250 10, 480 30 T 940 30 C 980 30, 980 90, 920 90 L 80 90"
                  stroke="#FECACA"
                  strokeDasharray="8 8"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
              </svg>

              <div className="relative z-10 grid grid-cols-1 gap-y-5 pl-10 lg:grid-cols-3 lg:gap-x-6 lg:gap-y-10 lg:pl-0">
                {SIM_STEPS.map((stepKey, index) => (
                  <div key={stepKey} className="relative flex items-center gap-3 lg:gap-4">
                    <span
                      className={cn(
                        'absolute -left-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm leading-5 font-semibold text-white lg:static lg:h-11 lg:w-11 lg:text-base lg:font-bold',
                        index < 3 ? 'bg-[#b70011] lg:bg-[#991B1B]' : 'bg-[#b70011] lg:bg-[#DC2626]',
                      )}
                    >
                      {index + 1}
                    </span>
                    <span className="text-base leading-6 font-semibold text-[#141b2b]">{t(stepKey)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
              {SIM_OPTIONS.map((option) => (
                <div
                  key={option.icon}
                  className="flex items-center gap-4 rounded-[24px] border border-[#E6BDB8]/50 bg-white p-4 lg:flex-row-reverse lg:justify-between lg:gap-4 lg:border-[#E2E8F0] lg:p-7"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FFDAD6]/60 text-[#b70011] lg:h-12 lg:w-12 lg:bg-[#FFF5F5]">
                    <SimGlyph name={option.icon} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base leading-6 font-semibold text-[#141b2b] lg:text-[20px] lg:leading-7 lg:tracking-[-0.005em]">
                      {t(option.titleKey)}
                    </h3>
                    <p className="mt-0.5 text-sm leading-5 text-[#5c403c] lg:mt-1 lg:text-[#475569]">
                      {t(option.descriptionKey)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="relative -mt-4 overflow-hidden rounded-t-[32px] bg-[#111827] px-5 pt-12 pb-14 text-white lg:mt-0 lg:rounded-none lg:px-0 lg:py-20">
          <div className="mx-auto flex max-w-[1160px] items-start gap-4 lg:items-center lg:gap-6 lg:px-8">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-white lg:h-16 lg:w-16 lg:rounded-[20px]">
              <svg
                aria-hidden="true"
                className="h-6 w-6 lg:h-[34px] lg:w-[34px]"
                viewBox="0 0 34 34"
                fill="none"
              >
                <path
                  d="M17 3L6 7.5V15.5C6 22.8 10.68 29.48 17 31.5C23.32 29.48 28 22.8 28 15.5V7.5L17 3Z"
                  stroke="#FFFFFF"
                  strokeLinejoin="round"
                  strokeWidth="2.4"
                />
                <path
                  d="M12.5 17L15.5 20L22 13.5"
                  stroke="#FFFFFF"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.4"
                />
              </svg>
            </div>
            <div>
              <h2 className="text-[20px] leading-7 font-semibold tracking-[-0.005em] text-white lg:text-[32px] lg:leading-10 lg:tracking-[-0.015em]">
                {t('landing.security.title')}
              </h2>
              <p className="mt-2 text-sm leading-5 text-white/80 lg:text-base lg:leading-6">
                {t('landing.security.body')}
              </p>
            </div>
          </div>
        </section>

        <section id="daftar-akhir" className="scroll-mt-24 bg-transparent lg:scroll-mt-28 lg:bg-white lg:py-20">
          <div className="mx-auto max-w-[1160px] lg:px-8">
            <div className="landing-cta-gradient relative -mt-5 overflow-hidden rounded-t-[32px] px-5 pt-12 pb-14 text-white lg:mt-0 lg:rounded-[32px] lg:px-8 lg:py-16 lg:text-center lg:shadow-[0_24px_48px_-12px_rgba(17,24,39,0.14),0_8px_20px_-6px_rgba(153,27,27,0.10)] xl:py-20">
              <div className="pointer-events-none absolute -top-16 -right-16 hidden h-64 w-64 rounded-full bg-white/10 lg:block" />
              <div className="pointer-events-none absolute -bottom-20 -left-12 hidden h-72 w-72 rounded-full bg-white/10 lg:block" />

              <div className="relative z-10 mx-auto max-w-2xl">
                <h2 className="text-[32px] leading-10 font-semibold tracking-[-0.015em] text-white lg:text-[40px] lg:leading-[48px] lg:font-bold lg:tracking-[-0.02em]">
                  {t('landing.cta.title')}
                </h2>
                <div className="mt-6 flex flex-wrap items-center gap-3 lg:mt-9 lg:justify-center lg:gap-4">
                  <Link
                    to={ROUTES.register}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[24px] bg-white px-6 text-sm leading-5 font-semibold text-[#b70011] transition-colors hover:bg-[#FFF5F5] lg:min-h-[48px] lg:rounded-full lg:px-8 lg:text-[15px] lg:text-[#991B1B]"
                  >
                    {t('landing.cta.register')}
                  </Link>
                  <Link
                    to={ROUTES.login}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[24px] border border-white/60 bg-white/10 px-6 text-sm leading-5 font-medium text-white transition-colors hover:bg-white/20 lg:min-h-[48px] lg:rounded-full lg:bg-transparent lg:px-8 lg:text-[15px] lg:font-semibold lg:hover:bg-white/10"
                  >
                    {t('landing.cta.login')}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
