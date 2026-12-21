import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import { Input } from '@/components/atoms/Input'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { FormField } from '@/components/molecules/FormField'
import { getApiErrorMessage } from '@/utils/apiError'
import { formatMsisdn } from '@/utils/format'
import { useGetProfileQuery, useUpdateProfileMutation } from '../api/profileApi'

const profileSchema = z.object({
  name: z.string().min(3, 'validation.nameMin'),
  email: z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'validation.emailFormat'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

export function ProfileForm() {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useGetProfileQuery()
  const [updateProfile, { isLoading: isSaving, error }] = useUpdateProfileMutation()
  const [savedMessage, setSavedMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '' },
  })

  useEffect(() => {
    if (data) reset({ name: data.name, email: data.email })
  }, [data, reset])

  const onSubmit = handleSubmit(async (values) => {
    setSavedMessage(null)
    try {
      await updateProfile(values).unwrap()
      setSavedMessage(t('profile.form.saved'))
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  if (isLoading) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6" aria-label={t('profile.loadingAria')}>
        <SkeletonBar className="h-6 w-40" />
        <SkeletonBar className="h-12 w-full" />
        <SkeletonBar className="h-12 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
        <p className="font-semibold">{t('profile.loadError')}</p>
        <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
          {t('common.retry')}
        </Button>
      </div>
    )
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-slate-900">{t('profile.form.title')}</h2>
        {data.nikVerified ? (
          <Badge tone="emerald">{t('profile.form.verifiedBadge', { masked: data.nikMasked })}</Badge>
        ) : (
          <Badge tone="amber">{t('profile.form.unverifiedBadge')}</Badge>
        )}
      </div>

      <dl className="mt-3 text-sm">
        <dt className="text-xs font-semibold text-slate-500 uppercase">{t('profile.form.msisdnLabel')}</dt>
        <dd className="font-mono font-semibold text-slate-800">{formatMsisdn(data.msisdn)}</dd>
      </dl>

      <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
        <FormField id="profile-name" label={t('profile.form.nameLabel')} error={errors.name?.message}>
          <Input
            id="profile-name"
            autoComplete="name"
            invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'profile-name-error' : undefined}
            {...register('name')}
          />
        </FormField>

        <FormField id="profile-email" label={t('profile.form.emailLabel')} error={errors.email?.message}>
          <Input
            id="profile-email"
            type="email"
            autoComplete="email"
            invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'profile-email-error' : undefined}
            {...register('email')}
          />
        </FormField>

        {error && (
          <p role="alert" className="rounded-xl bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">
            {getApiErrorMessage(error)}
          </p>
        )}
        {savedMessage && (
          <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            {savedMessage}
          </p>
        )}

        <Button type="submit" loading={isSaving}>
          {t('profile.form.submit')}
        </Button>
      </form>
    </section>
  )
}
