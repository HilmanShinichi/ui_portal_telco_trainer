import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Label } from '@/components/atoms/Label'

type FormFieldProps = {
  id: string
  label: string
  /** Pesan error dari Zod berupa key i18n (mis. `validation.msisdn`). */
  error?: string
  hint?: string
  children: ReactNode
}

/**
 * Label + control + pesan bantuan/error.
 * Control di dalam children sebaiknya memakai aria-describedby={`${id}-hint`} / `${id}-error`.
 */
export function FormField({ id, label, error, hint, children }: FormFieldProps) {
  const { t } = useTranslation()
  const translatedError = error ? t(error) : undefined

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {translatedError ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-rose-600">
          {translatedError}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
