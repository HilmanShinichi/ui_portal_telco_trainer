import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import catalogWaveDesktop from '@/assets/svg/decorative/catalog-wave-desktop.svg'
import catalogWaveMobile from '@/assets/svg/decorative/catalog-wave-mobile.svg'
import checkCirclePrimary from '@/assets/svg/icons/check-circle-primary.svg'
import checkWhite from '@/assets/svg/icons/check-white.svg'
import clockAmber from '@/assets/svg/icons/clock-amber.svg'
import infoCircleTeal from '@/assets/svg/icons/info-circle-teal.svg'
import warningTriangleLogin from '@/assets/svg/icons/warning-triangle-login.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { Spinner } from '@/components/atoms/Spinner'
import { ROUTES } from '@/constants/routes'
import {
  useCreatePackagePurchaseMutation,
  useGetPackagesQuery,
  useGetPackagePurchaseQuery,
} from '@/features/packages/api/packagesApi'
import { formatCatalogPrice, packageDisplayName } from '@/features/packages/utils/packageDisplay'
import { cn } from '@/utils/cn'
import { getApiErrorMessage } from '@/utils/apiError'

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hashSeed(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(i), 16777619)
  }
  return hash >>> 0
}

/** QR pembayaran dummy deterministik dari payload referensi (bukan QR sungguhan). */
function FakeQr({ seed, label }: { seed: string; label: string }) {
  const size = 25
  const rand = mulberry32(hashSeed(seed))
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)

  const cells: Array<{ x: number; y: number }> = []
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!inFinder(x, y) && rand() < 0.42) cells.push({ x, y })
    }
  }

  const finderOrigins = [
    { x: 0, y: 0 },
    { x: size - 7, y: 0 },
    { x: 0, y: size - 7 },
  ]
  const finderCells: Array<{ x: number; y: number }> = []
  for (const origin of finderOrigins) {
    for (let dy = 0; dy < 7; dy += 1) {
      for (let dx = 0; dx < 7; dx += 1) {
        const filled =
          dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4)
        if (filled) finderCells.push({ x: origin.x + dx, y: origin.y + dy })
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="h-full w-full">
      <rect width={size} height={size} fill="#FFFFFF" />
      {[...cells, ...finderCells].map((cell, index) => (
        <rect key={index} x={cell.x} y={cell.y} width="1" height="1" fill="#111827" />
      ))}
    </svg>
  )
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function CheckoutHero({ success }: { success: boolean }) {
  const { t } = useTranslation()
  return (
    <section className="catalog-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-6 pb-28 text-white lg:px-8 lg:pt-8 lg:pb-36">
      <div className="relative z-10 space-y-4">
        <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs leading-4 font-medium text-white lg:text-sm lg:leading-5">
          {t('checkout.eyebrow')}
        </span>
        <h1 className="text-[28px] leading-9 font-bold tracking-tight lg:text-[40px] lg:leading-[48px]">
          {success ? t('checkout.titleSuccess') : t('checkout.titleQris')}
        </h1>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 left-0 leading-none">
        <img src={catalogWaveMobile} alt="" className="block h-12 w-full lg:hidden" />
        <img src={catalogWaveDesktop} alt="" className="hidden h-[88px] w-full lg:block" />
      </div>
    </section>
  )
}

const OUTLINE_LINK_CLASS =
  'inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-[#E6BDB8] bg-white px-5 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011]'

export default function CheckoutPage() {
  const { t } = useTranslation()
  const { packageId } = useParams()
  const { data: packages, isLoading: packagesLoading } = useGetPackagesQuery()
  const pkg = packages?.find((item) => item.id === packageId)

  const [createPurchase, { isLoading: isCreating, error: createError, reset: resetCreate }] =
    useCreatePackagePurchaseMutation()
  // Referensi disimpan lokal agar tidak hilang saat cache API di-reset (mis. ganti bahasa).
  const [reference, setReference] = useState<string | null>(null)
  const startedForRef = useRef<string | null>(null)
  const [showPending, setShowPending] = useState(false)
  const [isManualChecking, setIsManualChecking] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  const startPurchase = useCallback(
    (id: string) => {
      if (startedForRef.current === id) return
      startedForRef.current = id
      void createPurchase(id)
        .unwrap()
        .then((purchase) => setReference(purchase.reference))
        .catch(() => {
          startedForRef.current = null
        })
    },
    [createPurchase],
  )

  useEffect(() => {
    if (pkg) startPurchase(pkg.id)
  }, [pkg, startPurchase])

  const {
    data: purchase,
    error: statusError,
    refetch,
  } = useGetPackagePurchaseQuery(reference ?? '', {
    skip: !reference,
    pollingInterval: 2000,
  })

  const isSuccess = purchase?.status === 'success'
  const isExpired = purchase?.status === 'expired'
  const isPending = !purchase || purchase.status === 'pending'

  useEffect(() => {
    if (!isPending) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [isPending])

  const handleCheck = async () => {
    if (!reference) return
    setIsManualChecking(true)
    try {
      const result = await refetch()
      if (result.data?.status === 'pending') setShowPending(true)
    } finally {
      setIsManualChecking(false)
    }
  }

  const handleRecreate = () => {
    if (!pkg) return
    startedForRef.current = null
    resetCreate()
    setReference(null)
    setShowPending(false)
    startPurchase(pkg.id)
  }

  if (packagesLoading) {
    return (
      <div>
        <CheckoutHero success={false} />
        <div className="relative z-10 -mt-16 rounded-[28px] border border-slate-200 bg-white p-6 shadow-[0_12px_36px_-8px_rgba(17,24,39,0.08)] lg:-mt-20 lg:p-10" aria-label={t('packages.loadingAria')}>
          <SkeletonBar className="h-8 w-1/3" />
          <SkeletonBar className="mt-6 h-40 w-full" />
          <SkeletonBar className="mt-6 h-12 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (!pkg) {
    return (
      <div>
        <CheckoutHero success={false} />
        <div className="relative z-10 mx-auto -mt-16 max-w-[560px] rounded-[28px] border border-[#E6BDB8]/60 bg-white p-6 shadow-[0_20px_40px_-12px_rgba(17,24,39,0.07)] lg:-mt-20 lg:p-10">
          <p role="alert" className="text-base leading-6 font-semibold text-[#b70011]">
            {t('checkout.notFound')}
          </p>
          <Link to={ROUTES.packages} className={cn(OUTLINE_LINK_CLASS, 'mt-5')}>
            {t('checkout.backToCatalog')}
          </Link>
        </div>
      </div>
    )
  }

  if (isSuccess && purchase) {
    return (
      <div>
        <CheckoutHero success />
        <div className="relative z-10 mx-auto -mt-16 max-w-[560px] rounded-[28px] border border-[#E6BDB8]/60 bg-white p-6 shadow-[0_20px_40px_-12px_rgba(17,24,39,0.07)] lg:-mt-20 lg:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[18px] bg-[#0f766e]">
            <img src={checkWhite} alt="" aria-hidden="true" className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-center text-[24px] leading-8 font-bold tracking-tight text-[#141b2b]">
            {t('checkout.titleSuccess')}
          </h2>
          <p className="mt-2 text-center text-base leading-6 text-[#475569]">
            {t('checkout.success.activeWith', { name: purchase.packageName })}
          </p>

          <div className="mt-6 space-y-4 rounded-[20px] border border-[#E6BDB8]/40 bg-[#fff5f5] p-5 text-left">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm leading-5 text-[#475569]">{t('checkout.success.packageLabel')}</span>
              <span className="text-base leading-6 font-semibold text-[#141b2b]">{purchase.packageName}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm leading-5 text-[#475569]">{t('checkout.success.validityLabel')}</span>
              <span className="text-base leading-6 font-semibold text-[#141b2b]">
                {t('common.daysCount', { days: purchase.validityDays })}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm leading-5 text-[#475569]">{t('checkout.success.methodLabel')}</span>
              <span className="text-base leading-6 font-semibold text-[#141b2b] uppercase">{purchase.method.toUpperCase()}</span>
            </div>
            <div className="flex items-baseline justify-between gap-3 border-t border-[#E6BDB8]/60 pt-4">
              <span className="text-base leading-6 font-semibold text-[#141b2b]">{t('checkout.success.totalPaid')}</span>
              <span className="text-[22px] leading-7 font-bold text-[#b70011] tabular-nums">
                {formatCatalogPrice(purchase.amount)}
              </span>
            </div>
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-center text-sm leading-5 text-[#475569]">
            <img src={infoCircleTeal} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
            {t('checkout.success.info')}
          </p>

          <div className="mt-6 space-y-3">
            <Link
              to={ROUTES.dashboard}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626]"
            >
              {t('checkout.success.goDashboard')}
            </Link>
            <Link to={ROUTES.packages} className={OUTLINE_LINK_CLASS}>
              {t('checkout.backToCatalog')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const displayName = packageDisplayName(pkg.name)
  const remainingMs = purchase ? new Date(purchase.expiresAt).getTime() - now : 0
  const showCreateError = Boolean(createError) && !purchase

  return (
    <div>
      <CheckoutHero success={false} />

      <div className="relative z-10 -mt-16 grid items-start gap-5 lg:-mt-20 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-5 lg:col-span-5">
          <section aria-labelledby="checkout-summary-title" className="rounded-[24px] border border-[#E6BDB8]/60 border-t-2 border-t-[#dc2626] bg-white p-5 shadow-[0_20px_40px_-12px_rgba(17,24,39,0.07)] lg:p-6">
            <h2 id="checkout-summary-title" className="hidden text-sm leading-5 font-semibold text-[#475569] lg:block">
              {t('checkout.summaryTitle')}
            </h2>
            <div className="flex items-start justify-between gap-3 lg:mt-3">
              <div className="min-w-0">
                <h3 className="text-[22px] leading-8 font-bold tracking-tight text-[#141b2b]">{displayName}</h3>
                <p className="mt-1 text-sm leading-5 text-[#475569]">
                  {t('checkout.validityLine', { days: pkg.validityDays })}
                </p>
              </div>
              <p className="shrink-0 text-[24px] leading-8 font-bold text-[#b70011] tabular-nums lg:hidden">
                {pkg.quotaGb}GB
              </p>
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-[#E6BDB8]/50 pt-4">
              <span className="hidden text-[40px] leading-[48px] font-bold tracking-tight text-[#141b2b] tabular-nums lg:block">
                {pkg.quotaGb}GB
              </span>
              <span className="text-sm leading-5 text-[#5c403c] lg:hidden">{t('packages.priceLabel')}</span>
              <span className="text-[22px] leading-7 font-bold text-[#141b2b] tabular-nums lg:text-[24px] lg:font-semibold lg:text-[#b70011]">
                {formatCatalogPrice(pkg.price)}
              </span>
            </div>
          </section>

          <section aria-labelledby="checkout-method-title" className="rounded-[24px] border border-[#E6BDB8]/60 bg-white p-5 shadow-[0_20px_40px_-12px_rgba(17,24,39,0.07)] lg:p-6">
            <h2 id="checkout-method-title" className="text-base leading-6 font-semibold text-[#141b2b]">
              {t('checkout.methodTitle')}
            </h2>
            <div aria-pressed="true" className="mt-4 flex min-h-[52px] items-center gap-2.5 rounded-2xl border-2 border-[#dc2626] bg-[#fff5f5] px-4 py-3">
              <img src={checkCirclePrimary} alt="" aria-hidden="true" className="hidden h-5 w-5 shrink-0 lg:block" />
              <span className="text-base leading-6 font-semibold text-[#141b2b]">QRIS</span>
              <span className="ml-auto inline-flex items-center gap-1.5 text-sm leading-5 font-semibold text-[#b70011] lg:hidden">
                <img src={checkCirclePrimary} alt="" aria-hidden="true" className="h-5 w-5 shrink-0" />
                {t('checkout.selected')}
              </span>
              <span className="ml-auto hidden rounded-full bg-[#b70011] px-3 py-1 text-xs leading-4 font-semibold text-white lg:inline-flex">
                {t('checkout.selected')}
              </span>
            </div>
          </section>
        </div>

        <section
          aria-labelledby="checkout-qris-title"
          className="rounded-[28px] border-2 border-[#dc2626] bg-white p-5 shadow-[0_28px_56px_-14px_rgba(153,27,27,0.16),0_10px_24px_-6px_rgba(17,24,39,0.06)] lg:col-span-7 lg:p-8"
        >
          <h2 id="checkout-qris-title" className="sr-only">
            {t('checkout.titleQris')}
          </h2>
          <div className="flex items-center justify-center gap-3 lg:justify-between">
            {isExpired ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#fecaca] bg-[#fef2f2] px-3.5 py-1.5 text-sm leading-5 font-semibold text-[#b70011]">
                <img src={warningTriangleLogin} alt="" aria-hidden="true" className="h-4 w-4 shrink-0" />
                {t('checkout.expired')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border border-[#fde68a] bg-[#fef3c7] px-3.5 py-1.5 text-sm leading-5 font-semibold text-[#92400e]">
                <img src={clockAmber} alt="" aria-hidden="true" className="h-4 w-4 shrink-0" />
                {t('checkout.waiting')}
              </span>
            )}
            <span className="hidden text-base leading-6 font-bold text-[#141b2b] lg:block">QRIS</span>
          </div>

          {showCreateError ? (
            <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-[#fecaca] bg-[#fff5f5] p-5">
              <img src={warningTriangleLogin} alt="" aria-hidden="true" className="mt-0.5 h-6 w-6 shrink-0" />
              <div>
                <p className="text-base leading-6 font-semibold text-[#141b2b]">{t('packages.loadError')}</p>
                <p className="mt-0.5 text-sm leading-5 text-[#475569]">{getApiErrorMessage(createError)}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="mt-5 flex flex-col items-center rounded-[20px] border border-[#E6BDB8]/40 bg-[#fff5f5] px-4 py-6">
                <div className="rounded-2xl bg-white p-4 shadow-[0_8px_24px_-8px_rgba(17,24,39,0.12)]">
                  <div className="h-[200px] w-[200px] lg:h-[230px] lg:w-[230px]">
                    <FakeQr seed={purchase?.qrPayload ?? purchase?.reference ?? 'waiting'} label={t('checkout.qrCaption')} />
                  </div>
                </div>
                <p className="mt-4 text-base leading-6 font-bold text-[#141b2b] lg:hidden">QRIS</p>
                <p className="mt-1 text-sm leading-5 text-[#475569]">{t('checkout.qrCaption')}</p>
                <p className="sr-only" role="status">
                  {purchase?.reference}
                </p>
              </div>

              <p className="mt-5 text-center text-sm leading-5 text-[#5c403c] lg:text-base lg:leading-6">
                {t('checkout.qrInstruction')}
              </p>
              {purchase && isPending && (
                <p className="mt-2 text-center text-sm leading-5 text-[#475569] tabular-nums" role="timer">
                  {t('checkout.qrExpiry', { time: formatCountdown(remainingMs) })}
                </p>
              )}

              <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-[#E6BDB8]/50 pt-4">
                <span className="text-base leading-6 font-semibold text-[#141b2b]">{t('checkout.totalLabel')}</span>
                <span className="text-[28px] leading-9 font-bold text-[#b70011] tabular-nums">
                  {formatCatalogPrice(pkg.price)}
                </span>
              </div>

              {statusError && (
                <p role="alert" className="mt-4 rounded-xl bg-[#FFDAD6]/60 px-4 py-3 text-sm leading-5 font-medium text-[#93000a]">
                  {getApiErrorMessage(statusError)}
                </p>
              )}
              {showPending && isPending && !isExpired && (
                <p role="status" className="mt-4 rounded-xl bg-[#9CF2E8]/40 px-4 py-3 text-sm leading-5 font-medium text-[#00504a]">
                  {t('checkout.stillPending')}
                </p>
              )}
              {isExpired && (
                <p role="alert" className="mt-4 rounded-xl bg-[#FFDAD6]/60 px-4 py-3 text-sm leading-5 font-medium text-[#93000a]">
                  {t('checkout.expiredBody')}
                </p>
              )}

              <div className="mt-5 space-y-3">
                {isExpired ? (
                  <button
                    type="button"
                    onClick={handleRecreate}
                    disabled={isCreating}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isCreating && <Spinner className="size-4" />}
                    {t('checkout.createQrAgain')}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void handleCheck()}
                    disabled={!reference || isManualChecking}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {(isManualChecking || isCreating) && <Spinner className="size-4" />}
                    {isManualChecking ? t('checkout.checking') : t('checkout.checkStatus')}
                  </button>
                )}
                <Link to={ROUTES.packages} className={OUTLINE_LINK_CLASS}>
                  {t('checkout.backToCatalog')}
                </Link>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
