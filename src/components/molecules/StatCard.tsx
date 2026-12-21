import { cn } from '@/utils/cn'

type StatCardProps = {
  label: string
  value: string
  hint?: string
  tone?: 'sky' | 'teal' | 'emerald' | 'amber'
  className?: string
}

const VALUE_TONES: Record<NonNullable<StatCardProps['tone']>, string> = {
  sky: 'text-sky-700',
  teal: 'text-teal-700',
  emerald: 'text-emerald-700',
  amber: 'text-amber-700',
}

export function StatCard({ label, value, hint, tone = 'sky', className }: StatCardProps) {
  return (
    <div className={cn('rounded-2xl border border-slate-200 bg-white p-4 shadow-sm', className)}>
      <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
      <p className={cn('mt-1 text-2xl font-extrabold', VALUE_TONES[tone])}>{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-600">{hint}</p>}
    </div>
  )
}
