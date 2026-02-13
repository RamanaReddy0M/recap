import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Calendar, Clock, Download } from 'lucide-react'
import { exportMeetings } from '@/api'
import type { MeetingGroupStats } from '@/types/meeting'
import { formatDateRange } from '@/lib/format'
import { cn } from '@/lib/utils'
import { MiniAreaChart } from './MiniAreaChart'

interface MeetingGroupCardProps {
  group: MeetingGroupStats
}

export function MeetingGroupCard({ group }: MeetingGroupCardProps) {
  const navigate = useNavigate()
  const dateRange = formatDateRange(group.firstConductedAt, group.lastConductedAt)

  const handleCardClick = () => {
    navigate(`/meetings?title=${encodeURIComponent(group.title)}`)
  }

  const handleExportClick = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await exportMeetings(group.title, 'md')
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.15 }}
      onClick={handleCardClick}
      className={cn(
        'rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 cursor-pointer',
        'hover:shadow-lg hover:shadow-black/40',
        'transition-shadow duration-150',
        'flex flex-col'
      )}
    >
      <h3 className="text-subheading font-medium text-[var(--text-primary)] truncate">
        {group.title}
      </h3>

      <div className="mt-2 space-y-1">
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-[var(--text-tertiary)] shrink-0" />
          <span className="text-caption text-[var(--text-secondary)]">
            {group.sessionCount} session{group.sessionCount !== 1 ? 's' : ''}
          </span>
          <span className="text-caption text-[var(--text-disabled)]">·</span>
          <span className="text-caption text-[var(--text-tertiary)] truncate">
            {dateRange}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={13} className="text-[var(--text-tertiary)] shrink-0" />
          <span className="text-caption text-[var(--text-secondary)]">
            {group.sessionCount > 1
              ? `Avg ${group.averageDurationMinutes}m per session`
              : `${group.totalDurationMinutes}m`
            }
          </span>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)] mb-1">
          Last 12 months
        </p>
        <MiniAreaChart monthlyCounts={group.monthlyCounts ?? []} />
      </div>

      <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 bg-white/5 px-3 py-1.5 text-sm font-medium text-[var(--text-primary)]">
          View sessions
          <ArrowRight size={14} className="text-[var(--text-primary)]" />
        </span>
        <button
          type="button"
          onClick={handleExportClick}
          className="inline-flex items-center justify-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-raised)] p-2 text-[var(--text-secondary)] hover:border-white/30 hover:bg-white/10 hover:text-[var(--text-primary)] transition-colors"
          title={`Export ${group.title}`}
        >
          <Download size={16} />
        </button>
      </div>
    </motion.div>
  )
}
