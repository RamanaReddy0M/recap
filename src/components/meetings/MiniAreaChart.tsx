import { useMemo, useId } from 'react'
import { motion } from 'framer-motion'
import { AreaChart, Area, ResponsiveContainer, XAxis, Tooltip } from 'recharts'
import type { MonthlyCount } from '@/types/meeting'

interface MiniAreaChartProps {
  monthlyCounts: MonthlyCount[]
}

function MiniTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null

  const count = payload[0].value
  const data = payload[0].payload

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-md px-2 py-1 shadow-lg z-50"
    >
      <p className="text-[10px] text-[var(--text-secondary)] font-medium">{data.monthLabel}</p>
      <p className="text-xs text-[var(--accent)] tabular-nums font-medium">
        {count} session{count !== 1 ? 's' : ''}
      </p>
    </motion.div>
  )
}

export function MiniAreaChart({ monthlyCounts }: MiniAreaChartProps) {
  const gradientId = useId()
  // Build last 12 months of data
  const data = useMemo(() => {
    const now = new Date()
    const months: { month: string; monthLabel: string; count: number }[] = []

    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      const match = monthlyCounts.find((mc) => mc.yearMonth === ym)
      months.push({
        month: ym,
        monthLabel: d.toLocaleString('en', { month: 'short' }),
        count: match?.count ?? 0,
      })
    }

    return months
  }, [monthlyCounts])

  const hasActivity = data.some((d) => d.count > 0)

  if (!hasActivity) {
    // Show a flat line at 0 — still looks intentional
    return (
      <div className="space-y-1">
        <div className="h-8 flex items-end">
          <div className="w-full h-[1px] bg-[var(--border-subtle)]" />
        </div>
        <div className="flex items-center justify-between text-[9px] text-[var(--text-disabled)]">
          {data.map((d, i) => (
            <span key={i} className="truncate" style={{ width: `${100 / 12}%` }}>
              {d.monthLabel}
            </span>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      <div className="h-8">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.25} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="count"
              stroke="var(--accent)"
              strokeWidth={1.5}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{
                r: 3,
                fill: 'var(--accent)',
                stroke: 'var(--bg-surface)',
                strokeWidth: 1.5,
              }}
              isAnimationActive={true}
              animationDuration={800}
              animationEasing="ease-out"
            />
            <Tooltip
              content={<MiniTooltip />}
              cursor={{
                stroke: 'var(--text-tertiary)',
                strokeWidth: 1,
                strokeDasharray: '2 2',
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-between text-[9px] text-[var(--text-disabled)]">
        {data.map((d, i) => (
          <span key={i} className="truncate text-center" style={{ width: `${100 / 12}%` }}>
            {d.monthLabel}
          </span>
        ))}
      </div>
    </div>
  )
}
