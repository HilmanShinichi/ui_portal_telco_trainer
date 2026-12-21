import { useTranslation } from 'react-i18next'
import { Badge, type BadgeTone } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { DataTable, type DataTableColumn } from '@/components/organisms/DataTable'
import { formatDateTime, formatRupiah } from '@/utils/format'
import type { Transaction } from '../api/walletApi'

type HistoryListProps = {
  transactions: Transaction[]
  isLoading: boolean
  isError: boolean
  onRetry: () => void
}

const STATUS_META: Record<Transaction['status'], { key: string; tone: BadgeTone }> = {
  success: { key: 'wallet.status.success', tone: 'emerald' },
  pending: { key: 'wallet.status.pending', tone: 'amber' },
  failed: { key: 'wallet.status.failed', tone: 'rose' },
}

export function HistoryList({ transactions, isLoading, isError, onRetry }: HistoryListProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4" aria-label={t('wallet.historyLoadingAria')}>
        {[0, 1, 2].map((item) => (
          <SkeletonBar key={item} className="h-10 w-full" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">
        <p className="font-semibold">{t('wallet.historyLoadError')}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={onRetry}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }

  const columns: Array<DataTableColumn<Transaction>> = [
    {
      key: 'title',
      header: t('wallet.cols.transaction'),
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.title}</p>
          <p className="text-xs text-slate-500">{formatDateTime(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: t('wallet.cols.status'),
      render: (row) => {
        const meta = STATUS_META[row.status]
        return <Badge tone={meta.tone}>{t(meta.key)}</Badge>
      },
    },
    {
      key: 'amount',
      header: t('wallet.cols.amount'),
      align: 'right',
      render: (row) => (
        <span className={row.type === 'credit' ? 'font-semibold text-emerald-700' : 'font-semibold text-slate-800'}>
          {row.type === 'credit' ? '+' : '−'}
          {formatRupiah(row.amount)}
        </span>
      ),
    },
  ]

  return (
    <DataTable
      caption={t('wallet.historyCaption')}
      columns={columns}
      rows={transactions}
      getRowKey={(row) => row.id}
      emptyMessage={t('wallet.historyEmpty')}
    />
  )
}
