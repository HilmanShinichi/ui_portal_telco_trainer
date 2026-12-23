import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import checkCircleTeal from '@/assets/svg/icons/check-circle-teal.svg'
import { Spinner } from '@/components/atoms/Spinner'
import { ROUTES } from '@/constants/routes'
import { getApiErrorMessage } from '@/utils/apiError'
import { cn } from '@/utils/cn'
import { useActivateNikMutation } from '../api/simApi'
import { nikSchema, type NikFormValues } from '../schemas/simSchema'

type NikActivationFormProps = {
  orderId: string
  onResetOrder: () => void
}

const FIELD_CLASS =
  'min-h-12 w-full rounded-xl border bg-white px-3.5 text-sm leading-5 tracking-widest text-[#141b2b] outline-none transition-colors placeholder:text-[#8a6d68] focus:border-[#b70011] focus:ring-2 focus:ring-[#FFDAD6] tabular-nums'

export function NikActivationForm({ orderId, onResetOrder }: NikActivationFormProps) {
  const { t } = useTranslation()
  const [activateNik, { isLoading, error }] = useActivateNikMutation()
  const [successMessage, setSuccessMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NikFormValues>({
    resolver: zodResolver(nikSchema),
    defaultValues: { nik: '', kk: '' },
  })

  const onSubmit = handleSubmit(async (values) => {
    try {
      const result = await activateNik({ orderId, nik: values.nik, kk: values.kk }).unwrap()
      // Data sensitif langsung dibersihkan dari memori form setelah dikirim.
      reset({ nik: '', kk: '' })
      setSuccessMessage(result.message)
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  if (successMessage) {
    return (
      <div role="status" className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl bg-[#E6F5F1] p-4 text-sm leading-5 text-[#00504a] lg:p-5">
          <img src={checkCircleTeal} alt="" aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="text-base leading-6 font-bold">{t('sim.activation.successTitle')}</p>
            <p className="mt-1">{successMessage}</p>
          </div>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            to={ROUTES.dashboard}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#b70011] px-6 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626]"
          >
            {t('sim.activation.backDashboard')}
          </Link>
          <button
            type="button"
            onClick={onResetOrder}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[#E6BDB8] bg-white px-6 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011]"
          >
            {t('sim.activation.orderAnother')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <div className="rounded-2xl border border-[#F0D9A8] bg-[#FFF8E8] px-4 py-3 text-xs leading-5 text-[#7a4a00]">
        <strong className="font-bold">{t('sim.activation.securityStrong')}</strong> {t('sim.activation.securityText')}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="activate-nik" className="block text-sm leading-5 font-medium text-[#141b2b]">
            {t('sim.activation.nikLabel')}
          </label>
          <input
            id="activate-nik"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={16}
            aria-invalid={Boolean(errors.nik) || undefined}
            aria-describedby={errors.nik ? 'activate-nik-error' : undefined}
            className={cn(FIELD_CLASS, 'mt-1.5', errors.nik ? 'border-[#b70011]' : 'border-[#E6BDB8]')}
            {...register('nik')}
          />
          {errors.nik?.message && (
            <p id="activate-nik-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
              {t(errors.nik.message)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="activate-kk" className="block text-sm leading-5 font-medium text-[#141b2b]">
            {t('sim.activation.kkLabel')}
          </label>
          <input
            id="activate-kk"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={16}
            aria-invalid={Boolean(errors.kk) || undefined}
            aria-describedby={errors.kk ? 'activate-kk-error' : undefined}
            className={cn(FIELD_CLASS, 'mt-1.5', errors.kk ? 'border-[#b70011]' : 'border-[#E6BDB8]')}
            {...register('kk')}
          />
          {errors.kk?.message && (
            <p id="activate-kk-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
              {t(errors.kk.message)}
            </p>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-2xl bg-[#FDECEA] px-4 py-3 text-sm leading-5 font-medium text-[#b70011]">
          {getApiErrorMessage(error)}
        </p>
      )}

      <button
        type="submit"
        disabled={isLoading}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#b70011] px-6 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:bg-[#E6BDB8]"
      >
        {isLoading && <Spinner className="size-4" />}
        {t('sim.activation.submit')}
      </button>
    </form>
  )
}