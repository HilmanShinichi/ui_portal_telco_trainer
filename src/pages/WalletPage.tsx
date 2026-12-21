import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'
import { Label } from '@/components/atoms/Label'
import { getApiErrorMessage } from '@/utils/apiError'
import { cn } from '@/utils/cn'
import { formatRupiah } from '@/utils/format'
import {
  useCreatePaymentMutation,
  useGetBalanceQuery,
  useGetTransactionsQuery,
  type PaymentMethod,
  type PaymentResult,
} from '@/features/wallet/api/walletApi'
import { HistoryList } from '@/features/wallet/components/HistoryList'
import { PaymentMethodPicker } from '@/features/wallet/components/PaymentMethodPicker'
import { WalletBalanceCard } from '@/features/wallet/components/WalletBalanceCard'

const QUICK_AMOUNTS = [25000, 50000, 100000, 200000]
const MIN_TOPUP = 10000

export default function WalletPage() {
  const { t } = useTranslation()
  const balanceQuery = useGetBalanceQuery()
  const transactionsQuery = useGetTransactionsQuery()
  const [createPayment, { isLoading: isPaying, error, reset }] = useCreatePaymentMutation()

  const [amount, setAmount] = useState('50000')
  const [method, setMethod] = useState<PaymentMethod>('qris')
  const [localError, setLocalError] = useState<string | null>(null)
  const [result, setResult] = useState<PaymentResult | null>(null)

  const parsedAmount = Number(amount)

  const handlePay = async () => {
    setLocalError(null)
    setResult(null)
    reset()
    if (!Number.isFinite(parsedAmount) || parsedAmount < MIN_TOPUP) {
      setLocalError(t('wallet.minError', { amount: formatRupiah(MIN_TOPUP) }))
      return
    }
    try {
      const payment = await createPayment({ amount: parsedAmount, method }).unwrap()
      setResult(payment)
    } catch {
      // Pesan error diambil dari state mutation.
    }
  }

  const payableAmount =
    Number.isFinite(parsedAmount) && parsedAmount > 0 ? ` ${formatRupiah(parsedAmount)}` : ''

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('wallet.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('wallet.subtitle')}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-start">
        <div className="space-y-4">
          {balanceQuery.isError ? (
            <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
              <p className="font-semibold">{t('wallet.balanceLoadError')}</p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => balanceQuery.refetch()}>
                {t('common.retry')}
              </Button>
            </div>
          ) : (
            <WalletBalanceCard
              balance={balanceQuery.data?.balance}
              updatedAt={balanceQuery.data?.updatedAt}
              isLoading={balanceQuery.isLoading}
            />
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{t('wallet.topupTitle')}</h2>

            <div className="mt-4 space-y-1.5">
              <Label htmlFor="topup-amount">{t('wallet.amountLabel')}</Label>
              <Input
                id="topup-amount"
                inputMode="numeric"
                value={amount}
                onChange={(event) => setAmount(event.target.value.replace(/\D/g, ''))}
                invalid={Boolean(localError)}
                aria-describedby="topup-amount-hint"
              />
              <p id="topup-amount-hint" className="text-xs text-slate-500">
                {t('wallet.amountHint', { amount: formatRupiah(MIN_TOPUP) })}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => {
                    setAmount(String(value))
                    setLocalError(null)
                  }}
                  aria-pressed={amount === String(value)}
                  className={cn(
                    'min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors',
                    amount === String(value)
                      ? 'border-sky-700 bg-sky-50 text-sky-800'
                      : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50',
                  )}
                >
                  {formatRupiah(value)}
                </button>
              ))}
            </div>

            <h3 className="mt-5 text-sm font-bold text-slate-800">{t('wallet.methodTitle')}</h3>
            <div className="mt-2">
              <PaymentMethodPicker value={method} onChange={setMethod} disabled={isPaying} />
            </div>

            {localError && (
              <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
                {localError}
              </p>
            )}
            {error && (
              <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
                {getApiErrorMessage(error)}
              </p>
            )}
            {result && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
              >
                <Icon name="check" className="mt-0.5 size-4 shrink-0" />
                <div>
                  <p className="font-semibold">{result.message}</p>
                  <p className="text-xs">
                    {t('wallet.reference')}{' '}
                    <span className="font-mono font-semibold">{result.reference}</span>
                  </p>
                </div>
              </div>
            )}

            <Button onClick={handlePay} loading={isPaying} size="lg" className="mt-5 w-full">
              {t('wallet.payButton', { amount: payableAmount })}
            </Button>
          </section>
        </div>

        <section className="space-y-3">
          <h2 className="text-lg font-bold text-slate-900">{t('wallet.historyTitle')}</h2>
          <HistoryList
            transactions={transactionsQuery.data ?? []}
            isLoading={transactionsQuery.isLoading}
            isError={transactionsQuery.isError}
            onRetry={() => {
              void transactionsQuery.refetch()
            }}
          />
        </section>
      </div>
    </div>
  )
}
