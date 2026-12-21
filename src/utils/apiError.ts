import i18n from '@/i18n'

/** Ambil pesan error dari hasil mutasi/query RTK Query untuk ditampilkan ke pengguna. */
export function getApiErrorMessage(error: unknown, fallback?: string): string {
  if (typeof error === 'object' && error !== null && 'data' in error) {
    const data = (error as { data?: unknown }).data
    if (typeof data === 'string') return data
    if (typeof data === 'object' && data !== null && 'message' in data) {
      const message = (data as { message?: unknown }).message
      if (typeof message === 'string') return message
    }
  }
  return fallback ?? i18n.t('common.genericError')
}
