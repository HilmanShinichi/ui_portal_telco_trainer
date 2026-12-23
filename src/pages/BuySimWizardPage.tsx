import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import catalogWaveDesktop from '@/assets/svg/decorative/catalog-wave-desktop.svg'
import catalogWaveMobile from '@/assets/svg/decorative/catalog-wave-mobile.svg'
import lockMuted from '@/assets/svg/icons/lock-muted.svg'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { Spinner } from '@/components/atoms/Spinner'
import { SimOrderStepper } from '@/components/organisms/SimOrderStepper'
import { ROUTES } from '@/constants/routes'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useGetPackagesQuery } from '@/features/packages/api/packagesApi'
import { useCreateOrderMutation, useGetNumbersQuery } from '@/features/sim-purchase/api/simApi'
import { AddressManager } from '@/features/sim-purchase/components/AddressManager'
import { CheckoutPanel } from '@/features/sim-purchase/components/CheckoutPanel'
import { DeliveryTracker } from '@/features/sim-purchase/components/DeliveryTracker'
import { NikActivationForm } from '@/features/sim-purchase/components/NikActivationForm'
import { NumberPackagePicker } from '@/features/sim-purchase/components/NumberPackagePicker'
import { SimTypeSelector } from '@/features/sim-purchase/components/SimTypeSelector'
import {
  resetDraft,
  setAddress,
  setNumber,
  setOrderId,
  setPaymentMethod,
  setStep,
  setType,
} from '@/features/sim-purchase/slices/orderDraftSlice'
import type { PaymentMethod } from '@/features/wallet/api/walletApi'
import { getApiErrorMessage } from '@/utils/apiError'
import { cn } from '@/utils/cn'
import { formatMsisdn, formatRupiah } from '@/utils/format'

const STEP_KEYS = [
  'sim.steps.type',
  'sim.steps.number',
  'sim.steps.address',
  'sim.steps.checkout',
  'sim.steps.tracking',
  'sim.steps.activation',
] as const

const STEP_SUBTITLE_KEYS = [
  'sim.meta.type.subtitle',
  'sim.meta.number.subtitle',
  'sim.meta.address.subtitle',
  'sim.meta.checkout.subtitle',
  'sim.meta.tracking.subtitle',
  'sim.meta.activation.subtitle',
] as const

const SIM_PRICE = { physical: 35000, esim: 20000 } as const

const SKELETON_STYLE = { backgroundColor: '#F6C9C4' } as const

function NextStepsAside({
  steps,
  current,
  loading,
}: {
  steps: string[]
  current: number
  loading: boolean
}) {
  const { t } = useTranslation()
  const remaining = steps.slice(current + 1)

  return (
    <aside
      aria-labelledby="sim-next-steps-title"
      className={cn(
        'rounded-[24px] border p-5 lg:p-6',
        loading ? 'border-transparent bg-[#EEF0FF]' : 'border-[#E6BDB8]/60 bg-white',
      )}
    >
      <h2 id="sim-next-steps-title" className="text-base leading-6 font-bold text-[#141b2b] lg:text-lg lg:leading-7">
        {t('sim.nextStepsTitle')}
      </h2>

      {remaining.length > 0 ? (
        loading ? (
          <ul className="mt-2">
            {remaining.map((label) => (
              <li key={label} className="py-3 text-sm leading-5 text-[#141b2b] lg:text-base lg:leading-6">
                {label}
              </li>
            ))}
          </ul>
        ) : (
          <ol className="mt-2 divide-y divide-[#E6BDB8]/50">
            {remaining.map((label, index) => (
              <li key={label} className="flex items-center gap-3.5 py-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[#8a6d68] text-xs leading-4 font-semibold text-[#5c403c]">
                  {index + 1}
                </span>
                <span className="text-sm leading-5 text-[#141b2b] lg:text-base lg:leading-6">{label}</span>
              </li>
            ))}
          </ol>
        )
      ) : (
        <p className="mt-3 text-sm leading-5 text-[#5c403c]">{t('sim.nextStepsLast')}</p>
      )}

      <div className="mt-4 flex items-center gap-2.5 border-t border-[#E6BDB8]/50 pt-4 text-[#5c403c]">
        <img src={lockMuted} alt="" aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="text-xs leading-4 lg:text-sm lg:leading-5">{t('sim.noteNikKk')}</span>
      </div>
    </aside>
  )
}

export default function BuySimWizardPage() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const draft = useAppSelector((state) => state.orderDraft)
  const numbersQuery = useGetNumbersQuery()
  const packagesQuery = useGetPackagesQuery()
  const [createOrder, { isLoading: isPaying }] = useCreateOrderMutation()
  const [maxReached, setMaxReached] = useState(draft.step)
  const [payError, setPayError] = useState<string | null>(null)

  const step = draft.step
  const method: PaymentMethod = (draft.paymentMethod as PaymentMethod | null) ?? 'qris'
  const total = draft.type === 'esim' ? SIM_PRICE.esim : SIM_PRICE.physical
  const packageName =
    packagesQuery.data?.find((pkg) => pkg.id === draft.packageId)?.name ?? t('sim.fallbackPackage')
  const steps = STEP_KEYS.map((key) => t(key))
  const updating = numbersQuery.isFetching || packagesQuery.isFetching
  const isLastStep = step === STEP_KEYS.length - 1
  const typeLoading = step === 0 && numbersQuery.isLoading
  const typeError = step === 0 && numbersQuery.isError

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), STEP_KEYS.length - 1)
    dispatch(setStep(clamped))
    setMaxReached((prev) => Math.max(prev, clamped))
    setPayError(null)
  }

  const canContinue = (() => {
    if (step === 0) return draft.type !== null && numbersQuery.isSuccess
    if (step === 1) return Boolean(draft.msisdn && draft.packageId)
    if (step === 2) return draft.address !== null
    if (step === 3) return draft.orderId !== null
    if (step === 4) return draft.orderId !== null
    return false
  })()

  const helperText = (() => {
    if (canContinue) return null
    if (step === 0) {
      if (typeLoading) return t('sim.waitingType')
      if (typeError) return t('sim.availability.loadErrorTitle')
      return t('sim.completeStep')
    }
    if (step === 3) return t('sim.payHint', { amount: formatRupiah(total) })
    return t('sim.completeStep')
  })()

  const handlePay = async () => {
    if (!draft.type || !draft.msisdn || !draft.packageId || !draft.address) return
    setPayError(null)
    try {
      const result = await createOrder({
        type: draft.type,
        msisdn: draft.msisdn,
        packageId: draft.packageId,
        address: draft.address,
        paymentMethod: method,
      }).unwrap()
      dispatch(setOrderId(result.orderId))
      setMaxReached((prev) => Math.max(prev, 4))
    } catch (err) {
      setPayError(getApiErrorMessage(err))
    }
  }

  const handleReset = () => {
    dispatch(resetDraft())
    setMaxReached(0)
    setPayError(null)
  }

  return (
    <div>
      <section className="catalog-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-6 pb-28 text-white lg:px-10 lg:pt-8 lg:pb-32">
        <div className="relative z-10">
          <p className="text-sm leading-5 text-white/90 lg:text-base">{t('sim.eyebrow')}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 lg:gap-4">
            <h1 className="text-[30px] leading-9 font-bold tracking-tight lg:text-[40px] lg:leading-[48px]">
              {t('sim.pageTitle')}
            </h1>
            {updating && (
              <span
                role="status"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs leading-4 font-medium whitespace-nowrap text-[#141b2b] shadow-[0_4px_16px_-4px_rgba(17,24,39,0.18)] lg:text-sm lg:leading-5"
              >
                <Spinner className="size-3.5 text-[#dc2626]" />
                {t('sim.updating')}
              </span>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 left-0 leading-none">
          <img src={catalogWaveMobile} alt="" className="block h-12 w-full lg:hidden" />
          <img src={catalogWaveDesktop} alt="" className="hidden h-[88px] w-full lg:block" />
        </div>
      </section>

      <section className="relative z-10 -mt-16 lg:-mt-24 lg:grid lg:grid-cols-12 lg:gap-x-8 lg:rounded-[28px] lg:border lg:border-[#E6BDB8]/50 lg:bg-white lg:p-10 lg:shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)]">
        <div className="rounded-[28px] border border-[#E6BDB8]/50 bg-white p-5 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.18)] lg:contents">
          <div className="border-b border-[#E6BDB8]/50 pb-6 lg:col-span-12 lg:pb-8">
            <SimOrderStepper steps={steps} current={step} maxReached={maxReached} onSelect={goTo} />
          </div>

          <div className="mt-6 lg:col-span-8 lg:mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[22px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[26px] lg:leading-8">
                  {steps[step]}
                </h2>
                {step > 0 && (
                  <p className="mt-1 text-sm leading-5 text-[#5c403c] lg:text-base lg:leading-6">
                    {t(STEP_SUBTITLE_KEYS[step])}
                  </p>
                )}
              </div>
              {typeLoading && (
                <span
                  role="status"
                  className="inline-flex items-center gap-2 text-xs leading-4 font-medium text-[#b70011] lg:text-sm lg:leading-5"
                >
                  <Spinner className="size-3.5" />
                  {t('sim.type.loading')}
                </span>
              )}
            </div>

            <div className="mt-5">
              {step === 0 &&
                (typeLoading ? (
                  <div
                    aria-busy="true"
                    aria-label={t('sim.type.loading')}
                    className="grid gap-5 md:grid-cols-2 lg:gap-6"
                  >
                    {[0, 1].map((index) => (
                      <div
                        key={index}
                        aria-hidden="true"
                        className="min-h-[210px] rounded-[24px] border border-[#F4D6D2] bg-[#FDECEA] p-6 lg:p-7"
                      >
                        <SkeletonBar className="h-5 w-36" style={{ ...SKELETON_STYLE, borderRadius: 9999 }} />
                        <div className="mt-7 space-y-3">
                          <SkeletonBar className="h-4 w-2/3" style={SKELETON_STYLE} />
                          <SkeletonBar className="h-4 w-1/2" style={SKELETON_STYLE} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    <SimTypeSelector value={draft.type} onChange={(type) => dispatch(setType(type))} />
                    {typeError && (
                      <div role="alert" className="mt-5 rounded-2xl border border-[#E6BDB8]/60 bg-[#FDECEA] p-5">
                        <div className="flex items-start gap-3">
                          <img
                            src={warningTrianglePrimary}
                            alt=""
                            aria-hidden="true"
                            className="mt-0.5 h-5 w-5 shrink-0"
                          />
                          <div>
                            <p className="text-base leading-6 font-bold text-[#b70011]">
                              {t('sim.availability.title')}
                            </p>
                            <p className="mt-1 text-sm leading-5 font-semibold text-[#b70011]">
                              {t('sim.availability.loadErrorTitle')}
                            </p>
                            <p className="mt-0.5 text-sm leading-5 text-[#5c403c]">
                              {t('sim.availability.loadErrorBody')}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void numbersQuery.refetch()}
                          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626]"
                        >
                          {t('sim.availability.retry')}
                        </button>
                      </div>
                    )}
                  </>
                ))}

              {step === 1 && (
                <NumberPackagePicker
                  msisdn={draft.msisdn}
                  packageId={draft.packageId}
                  onChange={(value) => dispatch(setNumber(value))}
                />
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <AddressManager
                    initial={draft.address}
                    simType={draft.type}
                    onSave={(address) => dispatch(setAddress(address))}
                  />
                  {draft.address && (
                    <p
                      role="status"
                      className="rounded-2xl bg-[#E6F5F1] px-4 py-3 text-sm leading-5 font-medium text-[#00504a]"
                    >
                      {t('sim.addressSaved', {
                        recipient: draft.address.recipient,
                        line: draft.address.line,
                        city: draft.address.city,
                        postalCode: draft.address.postalCode,
                      })}
                    </p>
                  )}
                </div>
              )}

              {step === 3 && (
                <CheckoutPanel
                  simType={draft.type ?? 'physical'}
                  packageName={packageName}
                  total={total}
                  paymentMethod={method}
                  onSelectMethod={(nextMethod) => dispatch(setPaymentMethod(nextMethod))}
                  onPay={handlePay}
                  isPaying={isPaying}
                  orderId={draft.orderId}
                  errorMessage={payError}
                />
              )}

              {step === 4 &&
                (draft.orderId ? (
                  <DeliveryTracker orderId={draft.orderId} />
                ) : (
                  <p role="alert" className="rounded-2xl bg-[#FFF8E8] px-4 py-3 text-sm leading-5 font-medium text-[#7a4a00]">
                    {t('sim.needPayment')}
                  </p>
                ))}

              {step === 5 &&
                (draft.orderId ? (
                  <NikActivationForm orderId={draft.orderId} onResetOrder={handleReset} />
                ) : (
                  <p role="alert" className="rounded-2xl bg-[#FFF8E8] px-4 py-3 text-sm leading-5 font-medium text-[#7a4a00]">
                    {t('sim.noOrder')}
                  </p>
                ))}
            </div>
          </div>
        </div>

        <div className="mt-5 lg:col-span-4 lg:mt-8">
          <NextStepsAside steps={steps} current={step} loading={typeLoading} />
        </div>

        {!isLastStep && (
          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between lg:col-span-12 lg:mt-8 lg:border-t lg:border-[#E6BDB8]/50 lg:pt-6">
            <button
              type="button"
              onClick={() => (step === 0 ? navigate(ROUTES.dashboard) : goTo(step - 1))}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-[#E6BDB8] bg-white px-8 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011] sm:w-auto"
            >
              {t('sim.previous')}
            </button>

            <div className="flex w-full flex-col items-center gap-2 sm:w-auto sm:flex-row sm:gap-4">
              {helperText && (
                <p className="order-2 text-xs leading-4 text-[#5c403c] sm:order-1 sm:text-sm sm:leading-5">
                  {helperText}
                </p>
              )}
              <button
                type="button"
                onClick={() => goTo(step + 1)}
                disabled={!canContinue}
                className="order-1 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#b70011] px-8 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:bg-[#E6BDB8] disabled:text-white sm:order-2 sm:w-auto"
              >
                {t('sim.continueTo', { step: steps[step + 1] })}
              </button>
            </div>
          </div>
        )}

        {draft.msisdn && step > 1 && step < 5 && (
          <p className="mt-4 text-xs leading-4 text-[#5c403c] lg:col-span-12">
            {t('sim.selectedNumber')}{' '}
            <span className="font-semibold text-[#141b2b] tabular-nums">{formatMsisdn(draft.msisdn)}</span>
          </p>
        )}
      </section>
    </div>
  )
}