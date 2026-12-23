import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import checkCircleTeal from '@/assets/svg/icons/check-circle-teal.svg'
import circleMuted from '@/assets/svg/icons/circle-muted.svg'
import warningTrianglePrimary from '@/assets/svg/icons/warning-triangle-primary.svg'
import { SkeletonBar } from '@/components/atoms/SkeletonBar'
import { getApiErrorMessage } from '@/utils/apiError'
import { useGetProfileQuery, useUpdateIdentityMutation } from '../api/profileApi'
import { cn } from '@/utils/cn'

const SKELETON_STYLE = { backgroundColor: '#FDE8E8' } as const

const identitySchema = z.object({
  nik: z.string().regex(/^\d{16}$/, 'validation.nik'),
})

type IdentityValues = z.infer<typeof identitySchema>

const INPUT_CLASS =
  'w-full rounded-xl border border-[#E6BDB8] bg-white px-3.5 py-2.5 text-sm leading-5 text-[#141b2b] outline-none placeholder:text-[#8a6d68] focus:border-[#b70011] focus:ring-2 focus:ring-[#FFDAD6] tabular-nums'

export function ProfileIdentity() {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch } = useGetProfileQuery()
  const [updateIdentity, { isLoading: isSaving, error: mutationError }] = useUpdateIdentityMutation()
  const [showForm, setShowForm] = useState(false)
  const [saved, setSaved] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<IdentityValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: { nik: '' },
  })

  const openForm = () => {
    setSaved(false)
    reset({ nik: '' })
    setShowForm(true)
  }

  const closeForm = () => {
    reset({ nik: '' })
    setShowForm(false)
  }

  const onSubmit = handleSubmit(async ({ nik }) => {
    setSaved(false)
    try {
      await updateIdentity({ nik }).unwrap()
      reset({ nik: '' })
      setShowForm(false)
      setSaved(true)
    } catch {
      // Pesan error diambil dari state mutation.
    }
  })

  if (isLoading) {
    return (
      <section aria-busy="true" aria-label={t('profile.identity.loadingAria')} className="border-b border-[#E6BDB8]/60 pb-10">
        <h2 className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[22px] lg:leading-8">
          {t('profile.identity.title')}
        </h2>
        <div className="mt-5 space-y-3">
          <SkeletonBar className="h-3.5 w-16" style={SKELETON_STYLE} />
          <SkeletonBar className="h-5 w-52" style={SKELETON_STYLE} />
          <SkeletonBar className="h-3.5 w-full" style={SKELETON_STYLE} />
          <SkeletonBar className="h-12 w-full sm:w-40" style={SKELETON_STYLE} />
        </div>
      </section>
    )
  }

  if (isError || !data) {
    return (
      <section className="border-b border-[#E6BDB8]/60 pb-10">
        <h2 className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[22px] lg:leading-8">
          {t('profile.identity.title')}
        </h2>
        <div role="alert" className="mt-5 rounded-2xl border border-[#E6BDB8]/60 bg-[#FDECEA] px-4 py-4">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white">
              <img src={warningTrianglePrimary} alt="" aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm leading-5 font-bold text-[#b70011] lg:text-base">
                {t('profile.identity.loadErrorTitle')}
              </p>
              <p className="mt-0.5 text-sm leading-5 text-[#5c403c]">{t('profile.identity.loadErrorBody')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-[#b70011] px-5 text-sm font-medium text-white hover:bg-[#dc2626]"
          >
            {t('profile.identity.retry')}
          </button>
        </div>
        <p className="mt-4 text-sm leading-5 text-[#5c403c]">{t('profile.identity.note')}</p>
      </section>
    )
  }

  return (
    <section aria-labelledby="profile-identity-title" className="border-b border-[#E6BDB8]/60 pb-10">
      <h2
        id="profile-identity-title"
        className="text-[20px] leading-7 font-bold tracking-tight text-[#141b2b] lg:text-[22px] lg:leading-8"
      >
        {t('profile.identity.title')}
      </h2>

      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm leading-5 text-[#5c403c]">{t('profile.identity.nikLabel')}</p>
          <p className="mt-1 text-lg leading-7 font-semibold tracking-tight whitespace-nowrap text-[#141b2b] tabular-nums">
            {data.nikMasked}
          </p>
        </div>
        <span
          className={cn(
            'inline-flex shrink-0 items-center gap-1.5 text-sm leading-5 font-semibold',
            data.nikVerified ? 'text-[#00665e]' : 'text-[#5c403c]',
          )}
        >
          <img
            src={data.nikVerified ? checkCircleTeal : circleMuted}
            alt=""
            aria-hidden="true"
            className="h-5 w-5"
          />
          {data.nikVerified ? t('profile.identity.verified') : t('profile.identity.unverified')}
        </span>
      </div>

      <p className="mt-3 text-sm leading-5 text-[#5c403c]">{t('profile.identity.note')}</p>

      {saved && (
        <p role="status" className="mt-4 rounded-2xl bg-[#E6F5F1] px-4 py-3 text-sm leading-5 font-medium text-[#00504a]">
          {t('profile.identity.saved')}
        </p>
      )}

      {!showForm && (
        <button
          type="button"
          onClick={openForm}
          className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl border border-[#E6BDB8] bg-white px-6 text-sm leading-5 font-medium text-[#141b2b] transition-colors hover:border-[#b70011] hover:text-[#b70011] sm:w-auto"
        >
          {t('profile.identity.update')}
        </button>
      )}

      {showForm && (
        <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4 rounded-2xl border border-[#E6BDB8]/60 bg-[#FFF6F5] p-4 lg:p-5">
          <h3 className="text-base leading-6 font-bold tracking-tight text-[#141b2b]">
            {t('profile.identity.formTitle')}
          </h3>
          <div>
            <label htmlFor="profile-nik" className="block text-sm leading-5 font-medium text-[#141b2b]">
              {t('profile.identity.nikInput')}
            </label>
            <input
              id="profile-nik"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={16}
              aria-invalid={Boolean(errors.nik) || undefined}
              aria-describedby={errors.nik ? 'profile-nik-error' : undefined}
              className={cn(INPUT_CLASS, 'mt-1.5', errors.nik && 'border-[#b70011]')}
              {...register('nik')}
            />
            {errors.nik?.message && (
              <p id="profile-nik-error" role="alert" className="mt-1 text-xs leading-4 font-medium text-[#b70011]">
                {t(errors.nik.message)}
              </p>
            )}
          </div>

          {mutationError && (
            <p role="alert" className="rounded-xl bg-[#FDECEA] px-3 py-2 text-sm leading-5 font-medium text-[#b70011]">
              {getApiErrorMessage(mutationError)}
            </p>
          )}

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#b70011] px-5 text-sm leading-5 font-semibold text-white transition-colors hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:bg-[#E6BDB8]"
            >
              {isSaving ? t('profile.identity.saving') : t('profile.identity.save')}
            </button>
            <button
              type="button"
              onClick={closeForm}
              disabled={isSaving}
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#E6BDB8] bg-white px-5 text-sm leading-5 font-medium text-[#141b2b] hover:border-[#b70011] hover:text-[#b70011]"
            >
              {t('profile.identity.cancel')}
            </button>
          </div>
        </form>
      )}
    </section>
  )
}