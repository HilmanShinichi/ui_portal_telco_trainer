import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { SimOrderStepper } from '@/components/organisms/SimOrderStepper'
import { useGetPackagesQuery } from '@/features/packages/api/packagesApi'
import { useCreateOrderMutation } from '@/features/sim-purchase/api/simApi'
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
import { formatMsisdn, formatRupiah } from '@/utils/format'

const STEP_KEYS = [
  'sim.steps.type',
  'sim.steps.number',
  'sim.steps.address',
  'sim.steps.checkout',
  'sim.steps.tracking',
  'sim.steps.activation',
] as const

const STEP_META_KEYS = [
  { title: 'sim.meta.type.title', subtitle: 'sim.meta.type.subtitle' },
  { title: 'sim.meta.number.title', subtitle: 'sim.meta.number.subtitle' },
  { title: 'sim.meta.address.title', subtitle: 'sim.meta.address.subtitle' },
  { title: 'sim.meta.checkout.title', subtitle: 'sim.meta.checkout.subtitle' },
  { title: 'sim.meta.tracking.title', subtitle: 'sim.meta.tracking.subtitle' },
  { title: 'sim.meta.activation.title', subtitle: 'sim.meta.activation.subtitle' },
] as const

const SIM_PRICE = { physical: 35000, esim: 20000 } as const

export default function BuySimWizardPage() {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const draft = useAppSelector((state) => state.orderDraft)
  const { data: packages } = useGetPackagesQuery()
  const [createOrder, { isLoading: isPaying }] = useCreateOrderMutation()
  const [maxReached, setMaxReached] = useState(draft.step)
  const [payError, setPayError] = useState<string | null>(null)

  const step = draft.step
  const method: PaymentMethod = (draft.paymentMethod as PaymentMethod | null) ?? 'qris'
  const total = draft.type === 'esim' ? SIM_PRICE.esim : SIM_PRICE.physical
  const packageName = packages?.find((pkg) => pkg.id === draft.packageId)?.name ?? t('sim.fallbackPackage')
  const steps = STEP_KEYS.map((key) => t(key))
  const meta = STEP_META_KEYS[step]

  const goTo = (next: number) => {
    const clamped = Math.min(Math.max(next, 0), STEP_KEYS.length - 1)
    dispatch(setStep(clamped))
    setMaxReached((prev) => Math.max(prev, clamped))
    setPayError(null)
  }

  const canContinue = (() => {
    if (step === 0) return draft.type !== null
    if (step === 1) return Boolean(draft.msisdn && draft.packageId)
    if (step === 2) return draft.address !== null
    if (step === 3) return draft.orderId !== null
    if (step === 4) return draft.orderId !== null
    return false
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
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('sim.pageTitle')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('sim.pageSubtitle')}</p>
      </header>

      <div className="mt-5">
        <SimOrderStepper steps={steps} current={step} maxReached={maxReached} onSelect={goTo} />
      </div>

      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-xs font-bold tracking-widest text-sky-700 uppercase">
          {t('sim.stage', { current: step + 1, total: STEP_KEYS.length })}
        </p>
        <h2 className="mt-1 text-lg font-bold text-slate-900">{t(meta.title)}</h2>
        <p className="mt-1 text-sm text-slate-600">{t(meta.subtitle)}</p>

        <div className="mt-5">
          {step === 0 && <SimTypeSelector value={draft.type} onChange={(type) => dispatch(setType(type))} />}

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
                <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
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
              <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {t('sim.needPayment')}
              </p>
            ))}

          {step === 5 &&
            (draft.orderId ? (
              <NikActivationForm orderId={draft.orderId} onResetOrder={handleReset} />
            ) : (
              <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">
                {t('sim.noOrder')}
              </p>
            ))}
        </div>
      </section>

      {step < STEP_KEYS.length - 1 && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <Button variant="secondary" onClick={() => goTo(step - 1)} disabled={step === 0}>
            <Icon name="arrow-left" className="size-4" />
            {t('sim.previous')}
          </Button>
          <div className="flex flex-wrap items-center gap-3">
            {!canContinue && (
              <p className="text-xs text-slate-500">
                {step === 3
                  ? t('sim.payHint', { amount: formatRupiah(total) })
                  : t('sim.completeStep')}
              </p>
            )}
            <Button onClick={() => goTo(step + 1)} disabled={!canContinue}>
              {t('sim.next')}
              <Icon name="arrow-right" className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {draft.msisdn && step > 1 && step < 5 && (
        <p className="mt-4 text-xs text-slate-500">
          {t('sim.selectedNumber')}{' '}
          <span className="font-mono font-semibold text-slate-700">{formatMsisdn(draft.msisdn)}</span>
        </p>
      )}
    </div>
  )
}
