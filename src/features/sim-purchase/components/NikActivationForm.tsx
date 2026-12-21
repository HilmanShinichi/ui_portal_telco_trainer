import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/atoms/Button'
import { Icon } from '@/components/atoms/Icon'
import { Input } from '@/components/atoms/Input'
import { FormField } from '@/components/molecules/FormField'
import { ROUTES } from '@/constants/routes'
import { getApiErrorMessage } from '@/utils/apiError'
import { useActivateNikMutation } from '../api/simApi'
import { nikSchema, type NikFormValues } from '../schemas/simSchema'

type NikActivationFormProps = {
  orderId: string
  onResetOrder: () => void
}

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
      <div role="status" className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">
          <Icon name="check" className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-bold">{t('sim.activation.successTitle')}</p>
            <p className="mt-1">{successMessage}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={ROUTES.dashboard}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
          >
            {t('sim.activation.backDashboard')}
          </Link>
          <Button variant="secondary" onClick={onResetOrder}>
            {t('sim.activation.orderAnother')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form className="space-y-4" onSubmit={onSubmit} noValidate>
      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
        <strong className="font-bold">{t('sim.activation.securityStrong')}</strong> {t('sim.activation.securityText')}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="activate-nik" label={t('sim.activation.nikLabel')} error={errors.nik?.message}>
          <Input
            id="activate-nik"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={16}
            className="font-mono tracking-widest"
            invalid={Boolean(errors.nik)}
            aria-describedby={errors.nik ? 'activate-nik-error' : undefined}
            {...register('nik')}
          />
        </FormField>

        <FormField id="activate-kk" label={t('sim.activation.kkLabel')} error={errors.kk?.message}>
          <Input
            id="activate-kk"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={16}
            className="font-mono tracking-widest"
            invalid={Boolean(errors.kk)}
            aria-describedby={errors.kk ? 'activate-kk-error' : undefined}
            {...register('kk')}
          />
        </FormField>
      </div>

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
          {getApiErrorMessage(error)}
        </p>
      )}

      <Button type="submit" loading={isLoading} size="lg">
        {t('sim.activation.submit')}
      </Button>
    </form>
  )
}
