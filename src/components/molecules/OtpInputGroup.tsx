import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/utils/cn'

type OtpInputGroupProps = {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
  invalid?: boolean
  variant?: 'default' | 'register' | 'login'
}

/** Spasi dipakai sebagai penanda slot kosong agar posisi digit tidak bergeser. */
const EMPTY = ' '

export function OtpInputGroup({
  value,
  onChange,
  length = 6,
  disabled = false,
  invalid = false,
  variant = 'default',
}: OtpInputGroupProps) {
  const { t } = useTranslation()
  const refs = useRef<Array<HTMLInputElement | null>>([])
  const isRegister = variant === 'register'
  const isPill = variant === 'register' || variant === 'login'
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
    <div
      className={
        isPill
          ? cn(
              'grid grid-cols-6 gap-2 sm:gap-3 lg:flex lg:justify-center lg:gap-3',
              isRegister && 'xl:gap-4',
            )
          : 'flex gap-2'
      }
      role="group"
      aria-label={t('otp.groupLabel', { length })}
    >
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
          className={
            isPill
              ? cn(
                  'h-12 w-full min-w-0 rounded-full border bg-white text-center text-base leading-6 font-semibold text-[#141b2b] tabular-nums transition-colors focus:border-[#b70011] focus:ring-2 focus:ring-[#b70011]/15 focus:outline-none disabled:cursor-not-allowed lg:h-12 lg:w-12 lg:rounded-[16px]',
                  isRegister && 'xl:h-14 xl:w-14 xl:text-[20px] xl:leading-7',
                  invalid ? 'border-[#ba1a1a]' : 'border-[#E6BDB8]',
                )
              : cn(
                  'h-13 w-11 rounded-xl border text-center font-mono text-xl font-bold text-slate-900 transition focus:ring-2 focus:ring-sky-600/20 focus:outline-none disabled:bg-slate-100',
                  invalid ? 'border-rose-500' : 'border-slate-300 focus:border-sky-600',
                )
          }
        />
      ))}
    </div>
  )
}
