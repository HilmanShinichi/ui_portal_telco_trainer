import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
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
      <dl className="grid gap-2 rounded-2xl bg-slate-50 p-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-xs font-semibold text-slate-500 uppercase">{t('sim.checkout.simTypeLabel')}</dt>
          <dd className="font-semibold text-slate-900">
            {simType === 'physical' ? t('sim.checkout.physical') : t('sim.checkout.esim')}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-slate-500 uppercase">{t('sim.checkout.packageLabel')}</dt>
          <dd className="font-semibold text-slate-900">{packageName}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-slate-500 uppercase">{t('sim.checkout.totalLabel')}</dt>
          <dd className="text-lg font-extrabold text-sky-800">{formatRupiah(total)}</dd>
        </div>
      </dl>

      <PaymentMethodPicker value={paymentMethod} onChange={onSelectMethod} disabled={isPaying || Boolean(orderId)} />

      {errorMessage && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {errorMessage}
        </p>
      )}

      {orderId ? (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800"
        >
          <Icon name="check" className="mt-0.5 size-4 shrink-0" />
          <span>
            {t('sim.checkout.paymentSuccess', { orderId })}{' '}
            <Badge tone="emerald" className="ml-2">
              {t('sim.checkout.paid')}
            </Badge>
          </span>
        </div>
      ) : (
        <Button onClick={onPay} loading={isPaying} size="lg" className="w-full sm:w-auto">
          {t('sim.checkout.pay', { amount: formatRupiah(total) })}
        </Button>
      )}
    </div>
  )
}
