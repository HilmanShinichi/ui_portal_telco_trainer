import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import avatarAccount from '@/assets/svg/illustrations/avatar-account.svg'
import catalogWaveDesktop from '@/assets/svg/decorative/catalog-wave-desktop.svg'
import catalogWaveMobile from '@/assets/svg/decorative/catalog-wave-mobile.svg'
import { Spinner } from '@/components/atoms/Spinner'
import { maskMsisdn } from '@/utils/format'

type ProfileHeroProps = {
  msisdn: string
  updating: boolean
}

export function ProfileHero({ msisdn, updating }: ProfileHeroProps) {
  const { t } = useTranslation()
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const photoUrlRef = useRef<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(
    () => () => {
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current)
    },
    [],
  )

  const handlePhoto = (file: File | undefined) => {
    if (!file) return
    if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current)
    const url = URL.createObjectURL(file)
    photoUrlRef.current = url
    setPhotoUrl(url)
  }

  return (
    <section className="catalog-hero-gradient relative overflow-hidden rounded-[28px] px-5 pt-6 pb-24 text-white lg:px-10 lg:pt-8 lg:pb-32">
      <div className="relative z-10">
        <p className="text-sm leading-5 text-white/90 lg:text-base">{t('profile.hero.eyebrow')}</p>

        <div className="mt-5 flex flex-col items-center gap-5 text-center lg:mt-6 lg:flex-row lg:items-center lg:gap-8 lg:text-left">
          <div className="flex shrink-0 flex-col items-center gap-3">
            <div className="rounded-full bg-white/70 p-1.5 shadow-[0_10px_28px_-12px_rgba(20,27,43,0.35)]">
              <img
                src={photoUrl ?? avatarAccount}
                alt={t('profile.hero.avatarAlt')}
                className="h-28 w-28 rounded-full bg-[#FFF6F5] object-cover lg:h-32 lg:w-32"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs leading-4 font-semibold text-[#00665e] lg:text-sm lg:leading-5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00665e]" aria-hidden="true" />
                {t('profile.hero.activeBadge')}
              </span>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex min-h-11 items-center rounded-full border border-white/30 bg-white/15 px-4 text-sm leading-5 font-medium text-white transition-colors hover:bg-white/25"
              >
                {t('profile.hero.changePhoto')}
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => handlePhoto(event.target.files?.[0])}
              />
            </div>

            {photoUrl && (
              <p role="status" className="max-w-56 text-xs leading-4 text-white/85">
                {t('profile.hero.photoNote')}
              </p>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="text-[30px] leading-9 font-bold tracking-tight lg:text-[38px] lg:leading-[46px]">
              {t('profile.hero.accountName')}
            </h1>
            <p className="mt-1 text-[34px] leading-[42px] font-bold tracking-tight whitespace-nowrap tabular-nums lg:mt-2 lg:text-[48px] lg:leading-[56px]">
              {maskMsisdn(msisdn)}
            </p>
            <p className="mt-1 text-sm leading-5 text-white/90 lg:text-base lg:leading-6">
              {t('profile.hero.statusLabel')}{' '}
              <span className="font-semibold text-white">{t('profile.hero.statusActive')}</span>
            </p>
          </div>

          {updating && (
            <span
              role="status"
              className="inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2.5 text-sm leading-5 font-medium whitespace-nowrap text-[#141b2b] shadow-[0_4px_16px_-4px_rgba(17,24,39,0.18)] lg:ml-auto"
            >
              <Spinner className="size-4 text-[#dc2626]" />
              {t('profile.hero.updating')}
            </span>
          )}
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 left-0 leading-none">
        <img src={catalogWaveMobile} alt="" className="block h-12 w-full lg:hidden" />
        <img src={catalogWaveDesktop} alt="" className="hidden h-[88px] w-full lg:block" />
      </div>
    </section>
  )
}