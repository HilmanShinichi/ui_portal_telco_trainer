import { useTranslation } from 'react-i18next'
import type { UsagePoint } from '../api/dashboardApi'

const BAR_COLORS = ['#F8C9C6', '#F5B5B0', '#F8C9C6', '#F28B82', '#EF6B63', '#B70011', '#F07167']

function formatBar(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} GB`
}

export function UsageChartPanel({ data }: { data: UsagePoint[] }) {
  const { t } = useTranslation()
  const max = Math.max(...data.map((point) => point.gb), 1)
  const peak = Math.max(...data.map((point) => point.gb))

  return (
    <div
      role="img"
      aria-label={t('dashboard.usageChartAria')}
      className="flex h-44 items-end justify-between gap-2 px-1 pt-2 sm:h-52 sm:gap-4"
    >
      {data.map((point, index) => {
        const highlighted = point.gb === peak
        return (
          <div key={`${point.day}-${index}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end">
            <span
              className={`mb-1.5 text-[11px] leading-4 font-semibold sm:text-xs ${
                highlighted ? 'text-[#b70011]' : 'text-[#5c403c]'
              }`}
            >
              {formatBar(point.gb)}
            </span>
            <div
              className="w-full max-w-12 rounded-full"
              style={{
                height: `${Math.max(18, (point.gb / max) * 100)}%`,
                backgroundColor: BAR_COLORS[index % BAR_COLORS.length],
              }}
            />
            <span
              className={`mt-2 text-xs leading-4 sm:text-sm ${
                highlighted ? 'font-bold text-[#b70011]' : 'font-medium text-[#5c403c]'
              }`}
            >
              {point.day}
            </span>
          </div>
        )
      })}
    </div>
  )
}
