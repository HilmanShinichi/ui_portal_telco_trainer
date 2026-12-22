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

type RedeemVoucherFormProps = {
  /** `embedded` = form polos tanpa kartu untuk ditempel di section Voucher katalog paket. */
  variant?: 'standalone' | 'embedded'
}

export function RedeemVoucherForm({ variant = 'standalone' }: RedeemVoucherFormProps) {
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

  if (variant === 'embedded') {
    return (
      <form className="flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <div>
          <label htmlFor="voucher-code" className="mb-2 block text-sm leading-5 font-medium text-[#141b2b]">
            {t('packages.voucher.codeLabel')}
          </label>
          <input
            id="voucher-code"
            type="text"
            autoComplete="off"
            placeholder="TELCO2026EXTRA"
            aria-invalid={Boolean(errors.code) || undefined}
            aria-describedby={errors.code ? 'voucher-code-error' : undefined}
            className="h-[48px] w-full rounded-xl border border-[#E6BDB8] bg-white px-4 font-mono text-sm tracking-wider text-[#141b2b] uppercase transition-colors outline-none placeholder:text-[#916f6b] focus:border-[#b70011]"
            {...register('code')}
          />
          {errors.code && (
            <p id="voucher-code-error" role="alert" className="mt-1.5 text-xs leading-4 font-medium text-[#ba1a1a]">
              {t(errors.code.message ?? 'validation.voucherCode')}
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-[#FFDAD6]/60 px-4 py-3 text-sm leading-5 font-medium text-[#93000a]">
            {getApiErrorMessage(error)}
          </p>
        )}
        {successMessage && (
          <p role="status" className="flex items-start gap-2 rounded-xl bg-[#9CF2E8]/40 px-4 py-3 text-sm leading-5 font-medium text-[#00504a]">
            <Icon name="check" className="mt-0.5 size-4 shrink-0" />
            {successMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading && <span className="mr-2 size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}
          {t('packages.voucher.submit')}
        </button>
      </form>
    )
  }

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
