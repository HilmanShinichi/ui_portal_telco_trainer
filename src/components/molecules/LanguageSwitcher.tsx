import { Fragment } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppDispatch } from '@/app/hooks'
import { baseApi } from '@/app/baseApi'
import { SUPPORTED_LANGUAGES, getCurrentLanguage, setLanguage, type Language } from '@/i18n'
import { cn } from '@/utils/cn'

const LABELS: Record<Language, string> = { id: 'ID', en: 'EN' }

type LanguageSwitcherProps = {
  className?: string
  variant?: 'default' | 'landing'
}

export function LanguageSwitcher({ className, variant = 'default' }: LanguageSwitcherProps) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()
  const current = getCurrentLanguage()
  const isLanding = variant === 'landing'

  const changeLanguage = async (language: Language) => {
    if (language === current) return
    await setLanguage(language)
    // Data & pesan dari backend dilokalkan lewat Accept-Language; muat ulang cache query.
    dispatch(baseApi.util.resetApiState())
  }

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className={cn(
        'inline-flex items-center p-0.5',
        isLanding
          ? 'rounded-full border border-[#CBD5E1] bg-white'
          : 'gap-0.5 rounded-xl border border-slate-200 bg-slate-50',
        className,
      )}
    >
      {SUPPORTED_LANGUAGES.map((language, index) => {
        const active = current === language
        return (
          <Fragment key={language}>
            {isLanding && index > 0 && (
              <span aria-hidden="true" className="mx-0.5 hidden h-5 w-px bg-[#CBD5E1] sm:block" />
            )}
            <button
              type="button"
              lang={language}
              aria-pressed={active}
              onClick={() => void changeLanguage(language)}
              className={cn(
                'inline-flex items-center justify-center transition-colors',
                isLanding
                  ? cn(
                      'min-h-[40px] rounded-full px-2 text-[11px] sm:px-3.5 sm:text-[13px]',
                      active
                        ? 'bg-[#dc2626] font-bold text-white'
                        : 'bg-transparent font-medium text-[#334155] hover:text-[#111827]',
                    )
                  : cn(
                      'min-h-8 min-w-9 rounded-lg px-2 text-xs font-bold',
                      active ? 'bg-sky-700 text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-slate-900',
                    ),
              )}
            >
              {LABELS[language]}
            </button>
          </Fragment>
        )
      })}
    </div>
  )
}
