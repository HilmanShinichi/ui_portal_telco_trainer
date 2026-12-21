import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { UsagePoint } from '../api/dashboardApi'

export function UsageChartPanel({ data }: { data: UsagePoint[] }) {
  const { t } = useTranslation()
  const usageLabel = t('dashboard.usageLabel')

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} width={48} />
          <Tooltip
            cursor={{ fill: 'rgba(2, 132, 199, 0.08)' }}
            formatter={(value) => [`${Number(value).toFixed(1)} GB`, usageLabel]}
            contentStyle={{ borderRadius: 12, borderColor: '#cbd5e1', fontSize: 12 }}
          />
          <Bar dataKey="gb" name={usageLabel} fill="#0284c7" radius={[6, 6, 0, 0]} maxBarSize={48} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
