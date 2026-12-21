import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

type OtpInputGroupProps = {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
  invalid?: boolean
}

/** Spasi dipakai sebagai penanda slot kosong agar posisi digit tidak bergeser. */
const EMPTY = ' '

export function OtpInputGroup({ value, onChange, length = 6, disabled = false, invalid = false }: OtpInputGroupProps) {
  const { t } = useTranslation()
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const digits = Array.from({ length }, (_, i) => {
    const char = value[i]
    return char && char !== EMPTY ? char : ''
  })

  const commit = (next: string[], focusIndex?: number) => {
    onChange(next.map((digit) => digit || EMPTY).join(''))
    if (focusIndex !== undefined) focusAt(focusIndex)
  }

  const focusAt = (index: number) => {
    const el = refs.current[Math.min(Math.max(index, 0), length - 1)]
    el?.focus()
    el?.select()
  }

  const applyDigits = (startIndex: number, cleaned: string) => {
    const next = digits.slice()
    let cursor = startIndex
    for (const ch of cleaned) {
      if (cursor >= length) break
      next[cursor] = ch
      cursor += 1
    }
    commit(next, Math.min(cursor, length - 1))
  }

  const handleChange = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '')
    if (!cleaned) {
      const next = digits.slice()
      next[index] = ''
      commit(next, index)
      return
    }
    applyDigits(index, cleaned)
  }

  const handleKeyDown = (index: number, key: string) => {
    if (key === 'Backspace' && !digits[index] && index > 0) {
      const next = digits.slice()
      next[index - 1] = ''
      commit(next, index - 1)
    } else if (key === 'ArrowLeft') {
      focusAt(index - 1)
    } else if (key === 'ArrowRight') {
      focusAt(index + 1)
    }
  }

  return (
    <div className="flex gap-2" role="group" aria-label={t('otp.groupLabel', { length })}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el
          }}
          value={digit}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event.key)}
          onFocus={(event) => event.target.select()}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={t('otp.digitLabel', { index: index + 1 })}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          className={cn(
            'h-13 w-11 rounded-xl border text-center font-mono text-xl font-bold text-slate-900 transition focus:ring-2 focus:ring-sky-600/20 focus:outline-none disabled:bg-slate-100',
            invalid ? 'border-rose-500' : 'border-slate-300 focus:border-sky-600',
          )}
        />
      ))}
    </div>
  )
}
