import { useTranslation } from 'react-i18next'
import checkCircleTeal from '@/assets/svg/icons/check-circle-teal.svg'
import { Spinner } from '@/components/atoms/Spinner'
import { PaymentMethodPicker } from '@/features/wallet/components/PaymentMethodPicker'
import type { PaymentMethod } from '@/features/wallet/api/walletApi'
import { formatRupiah } from '@/utils/format'
import type { SimType } from '../slices/orderDraftSlice'

type CheckoutPanelProps = {
  simType: SimType
  packageName: string
  total: number
  paymentMethod: PaymentMethod
  onSelectMethod: (method: PaymentMethod) => void
  onPay: () => void
  isPaying: boolean
  orderId: string | null
  errorMessage: string | null
}

export function CheckoutPanel({
  simType,
  packageName,
  total,
  paymentMethod,
  onSelectMethod,
  onPay,
  isPaying,
  orderId,
  errorMessage,
}: CheckoutPanelProps) {
  const { t } = useTranslation()

  return (
    <div className="space-y-5">
      <dl className="grid gap-4 rounded-2xl border border-[#E6BDB8]/50 bg-[#FFF9F8] p-4 sm:grid-cols-3">
        <div>
          <dt className="text-xs leading-4 font-medium text-[#5c403c]">{t('sim.checkout.simTypeLabel')}</dt>
          <dd className="mt-1 text-sm leading-5 font-semibold text-[#141b2b]">
            {simType === 'physical' ? t('sim.checkout.physical') : t('sim.checkout.esim')}
          </dd>
        </div>
        <div>
          <dt className="text-xs leading-4 font-medium text-[#5c403c]">{t('sim.checkout.packageLabel')}</dt>
          <dd className="mt-1 text-sm leading-5 font-semibold text-[#141b2b]">{packageName}</dd>
        </div>
        <div>
          <dt className="text-xs leading-4 font-medium text-[#5c403c]">{t('sim.checkout.totalLabel')}</dt>
          <dd className="mt-1 text-lg leading-7 font-bold text-[#b70011] tabular-nums">{formatRupiah(total)}</dd>
        </div>
      </dl>

      <PaymentMethodPicker
        value={paymentMethod}
        onChange={onSelectMethod}
        disabled={isPaying || Boolean(orderId)}
        tone="modern"
      />

      {errorMessage && (
        <p role="alert" className="rounded-2xl bg-[#FDECEA] px-4 py-3 text-sm leading-5 font-medium text-[#b70011]">
          {errorMessage}
        </p>
      )}

      {orderId ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl bg-[#E6F5F1] px-4 py-3 text-sm leading-5 font-medium text-[#00504a]"
        >
          <img src={checkCircleTeal} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            {t('sim.checkout.paymentSuccess', { orderId })}{' '}
            <span className="ml-1 inline-flex rounded-full bg-[#00665e] px-2.5 py-0.5 text-xs leading-4 font-semibold text-white">
              {t('sim.checkout.paid')}
            </span>
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={onPay}
          disabled={isPaying}
          className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[#b70011] px-6 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:bg-[#E6BDB8] sm:w-auto"
        >
          {isPaying && <Spinner className="size-4" />}
          {isPaying ? t('sim.checkout.processing') : t('sim.checkout.pay', { amount: formatRupiah(total) })}
        </button>
      )}
    </div>
  )
}