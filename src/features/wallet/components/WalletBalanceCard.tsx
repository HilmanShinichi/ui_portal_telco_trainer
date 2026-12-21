import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/atoms/Icon'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { formatDateTime, formatRupiah } from '@/utils/format'

type WalletBalanceCardProps = {
  balance?: number
  updatedAt?: string
  isLoading: boolean
}

export function WalletBalanceCard({ balance, updatedAt, isLoading }: WalletBalanceCardProps) {
  const { t } = useTranslation()

  return (
    <section className="rounded-2xl bg-gradient-to-br from-sky-800 to-teal-800 p-5 text-white shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-sky-100 uppercase">
        <Icon name="wallet" className="size-4" />
        {t('wallet.balance.label')}
      </div>
      {isLoading ? (
        <SkeletonBar className="mt-3 h-9 w-48 bg-white/20" />
      ) : (
        <p className="mt-2 text-3xl font-extrabold tracking-tight">{formatRupiah(balance ?? 0)}</p>
      )}
      <p className="mt-2 text-xs text-sky-100">
        {updatedAt
          ? t('wallet.balance.updatedAt', { date: formatDateTime(updatedAt) })
          : t('wallet.balance.hint')}
      </p>
    </section>
  )
}
