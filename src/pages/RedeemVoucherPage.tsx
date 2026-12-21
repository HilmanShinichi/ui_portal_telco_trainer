import { useTranslation } from 'react-i18next'
import { Icon } from '@/components/atoms/Icon'
import { RedeemVoucherForm } from '@/features/voucher/components/RedeemVoucherForm'

export default function RedeemVoucherPage() {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{t('voucher.title')}</h1>
        <p className="mt-1 text-sm text-slate-600">{t('voucher.subtitle')}</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] lg:items-start">
        <RedeemVoucherForm />

        <aside className="rounded-2xl border border-sky-200 bg-sky-50 p-5 text-sm text-sky-900">
          <div className="flex items-center gap-2 font-bold">
            <Icon name="shield" className="size-5" />
            {t('voucher.howItWorks')}
          </div>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sky-900/90">
            <li>{t('voucher.items.validate')}</li>
            <li>{t('voucher.items.invalidate')}</li>
            <li>{t('voucher.items.sync')}</li>
            <li>{t('voucher.items.singleUse')}</li>
          </ul>
        </aside>
      </div>
    </div>
  )
}
