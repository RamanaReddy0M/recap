import { useMemo, useId } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import type { MeetingGroupStats } from '@/types/meeting'

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
]

interface ActivityChartProps {
  groups: MeetingGroupStats[]
}

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null

  const count = payload[0].value

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg px-3 py-2 shadow-lg"
    >
      <p className="text-caption text-[var(--text-secondary)] font-medium">{label}</p>
      <p className="text-body text-[var(--accent)] tabular-nums">
        {count} meeting{count !== 1 ? 's' : ''}
      </p>
    </motion.div>
  )
}

export function ActivityChart({ groups }: ActivityChartProps) {
  const gradientId = useId()
  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth() // 0-indexed

  // Aggregate monthly counts across all groups for current year
  const chartData = useMemo(() => {
    const monthlyCounts: Record<number, number> = {}
    for (const group of groups) {
      for (const mc of group.monthlyCounts ?? []) {
        if (mc.year === currentYear) {
          monthlyCounts[mc.month] = (monthlyCounts[mc.month] ?? 0) + mc.count
        }
      }
    }

    return MONTHS.map((name, i) => ({
      name,
      month: i,
      count: monthlyCounts[i + 1] ?? 0, // monthlyCounts is 1-indexed
      isFuture: i > currentMonth,
    }))
  }, [groups, currentYear, currentMonth])

  // Only show data up to current month (don't plot future months as 0)
  const visibleData = chartData.filter((d) => !d.isFuture)

  const totalMeetings = visibleData.reduce((sum, d) => sum + d.count, 0)
  const maxCount = Math.max(...visibleData.map((d) => d.count), 1)

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-subtle)] p-5 pb-3 mb-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium">
          {currentYear} Activity
        </h3>
        <span className="text-caption text-[var(--text-tertiary)]">
          {totalMeetings} meeting{totalMeetings !== 1 ? 's' : ''} this year
        </span>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart
          data={visibleData}
          margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
        >
          {/* Gradient definition */}
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.02} />
            </linearGradient>
          </defs>

          {/* Subtle grid lines — horizontal only */}
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            horizontal={true}
            vertical={false}
          />

          {/* X axis — month labels */}
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 11,
              fill: 'var(--text-tertiary)',
            }}
            dy={8}
          />

          {/* Y axis — count, minimal */}
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{
              fontSize: 10,
              fill: 'var(--text-disabled)',
            }}
            allowDecimals={false}
            domain={[0, Math.ceil(maxCount * 1.2)]}
            width={30}
          />

          {/* Tooltip */}
          <Tooltip
            content={<CustomTooltip />}
            cursor={{
              stroke: 'var(--text-tertiary)',
              strokeWidth: 1,
              strokeDasharray: '4 4',
            }}
          />

          {/* The area */}
          <Area
            type="monotone"
            dataKey="count"
            stroke="var(--accent)"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={{
              r: 4,
              fill: 'var(--accent)',
              stroke: 'var(--bg-surface)',
              strokeWidth: 2,
            }}
            // Animation
            isAnimationActive={true}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  )
}
