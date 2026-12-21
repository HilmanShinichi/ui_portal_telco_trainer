import type { ComponentPropsWithRef } from 'react'
import { cn } from '@/utils/cn'

export function Label({ className, ...rest }: ComponentPropsWithRef<'label'>) {
  return <label className={cn('block text-sm font-semibold text-slate-700', className)} {...rest} />
}
