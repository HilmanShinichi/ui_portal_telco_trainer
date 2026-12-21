import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { Icon } from '@/components/atoms/Icon'
import { FormField } from '@/components/molecules/FormField'
import { useAppSelector } from '@/app/hooks'
import { getApiErrorMessage } from '@/utils/apiError'
import { useRedeemVoucherMutation } from '../api/voucherApi'
import { voucherSchema, type VoucherFormValues } from '../schemas/voucherSchema'

export function RedeemVoucherForm() {
  const { t } = useTranslation()
  const msisdn = useAppSelector((state) => state.auth.activeMsisdn)
  const [redeem, { isLoading, error, reset }] = useRedeemVoucherMutation()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset: resetForm,
    formState: { errors },
  } = useForm<VoucherFormValues>({
    resolver: zodResolver(voucherSchema),
    defaultValues: { code: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    setSuccessMessage(null)
    reset()
    try {
      const result = await redeem({ code: values.code, msisdn }).unwrap()
      setSuccessMessage(result.message)
      resetForm()
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">{t('voucher.form.title')}</h2>
      <p className="mt-1 text-sm text-slate-600">{t('voucher.form.subtitle')}</p>

      <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
        <FormField
          id="voucher-code"
          label={t('voucher.form.codeLabel')}
          error={errors.code?.message}
          hint={t('voucher.form.codeHint')}
        >
          <Input
            id="voucher-code"
            placeholder="TELCO2026EXTRA"
            autoComplete="off"
            className="font-mono tracking-wider uppercase"
            invalid={Boolean(errors.code)}
            aria-describedby={errors.code ? 'voucher-code-error' : 'voucher-code-hint'}
            {...register('code')}
          />
        </FormField>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {getApiErrorMessage(error)}
          </p>
        )}
        {successMessage && (
          <p
            role="status"
            className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800"
          >
            <Icon name="check" className="mt-0.5 size-4 shrink-0" />
            {successMessage}
          </p>
        )}

        <Button type="submit" loading={isLoading} className="w-full sm:w-auto" size="lg">
          {t('voucher.form.submit')}
        </Button>
      </form>
    </div>
  )
}
