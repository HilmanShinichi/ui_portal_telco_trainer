import type { CSSProperties } from 'react'
import { cn } from '@/utils/cn'

export function SkeletonBar({ className, style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" style={style} className={cn('animate-pulse rounded-lg bg-slate-200', className)} />
}
