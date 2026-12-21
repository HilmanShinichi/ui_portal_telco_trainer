import i18n from '@/i18n'

/** Format mata uang selalu gaya Indonesia (Rp 125.000) agar konsisten di kedua bahasa. */
const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

function dateFormatter(): Intl.DateTimeFormat {
  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'id-ID'
  return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
}

export function formatRupiah(value: number): string {
  return rupiahFormatter.format(value)
}

export function formatGb(value: number): string {
  return `${value.toFixed(1)} GB`
}

export function formatDateTime(iso: string): string {
  return dateFormatter().format(new Date(iso))
}

/** 081234567890 -> 0812-3456-7890 */
export function formatMsisdn(msisdn: string): string {
  const digits = msisdn.replace(/\D/g, '')
  if (digits.length < 10) return msisdn
  return `${digits.slice(0, 4)}-${digits.slice(4, 8)}-${digits.slice(8)}`
}

/** 081234567890 -> 0812••••7890 */
export function maskMsisdn(msisdn: string): string {
  const digits = msisdn.replace(/\D/g, '')
  if (digits.length < 8) return msisdn
  return `${digits.slice(0, 4)}••••${digits.slice(-4)}`
}
