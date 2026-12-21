import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

type InputProps = ComponentPropsWithRef<'input'> & { invalid?: boolean }

export function Input({ className, invalid = false, ...rest }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        'min-h-12 w-full rounded-xl border bg-white px-3.5 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-sky-600 focus:ring-2 focus:ring-sky-600/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500',
        invalid ? 'border-rose-500' : 'border-slate-300',
        className,
      )}
      {...rest}
    />
  )
}
