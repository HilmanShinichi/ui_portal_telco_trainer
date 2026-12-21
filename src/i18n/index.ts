import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { en } from './locales/en'
import { id } from './locales/id'

export const SUPPORTED_LANGUAGES = ['id', 'en'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

/** Preferensi bahasa UI (non-sensitif) disimpan agar pilihan pengguna bertahan. */
const LANGUAGE_STORAGE_KEY = 'telco.language'

function isLanguage(value: string | null): value is Language {
  return value === 'id' || value === 'en'
}

function detectLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isLanguage(saved)) return saved
  } catch {
    // Storage bisa diblokir; pakai default Indonesia.
  }
  return 'id'
}

function resolveLanguage(language: string | undefined): Language {
  return language?.startsWith('en') ? 'en' : 'id'
}

void i18n.use(initReactI18next).init({
  resources: {
    id: { translation: id },
    en: { translation: en },
  },
  lng: detectLanguage(),
  fallbackLng: 'id',
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: { escapeValue: false },
})

function syncDocumentLang(language: string) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = resolveLanguage(language)
  }
}

syncDocumentLang(i18n.language)
i18n.on('languageChanged', syncDocumentLang)

export async function setLanguage(language: Language): Promise<void> {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {
    // Persistensi bahasa opsional; abaikan bila storage tidak tersedia.
  }
  await i18n.changeLanguage(language)
}

export function getCurrentLanguage(): Language {
  return resolveLanguage(i18n.resolvedLanguage ?? i18n.language)
}

export default i18n
