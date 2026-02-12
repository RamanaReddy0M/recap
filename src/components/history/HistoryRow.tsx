import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight, FileAudio, Copy } from 'lucide-react'
import { ResultCell } from './ResultCell'
import { StatusBadge } from './StatusBadge'
import type { ImportJob } from '@/types/import'
import { formatShortDate, formatTime, formatJobDuration } from '@/lib/format'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface HistoryRowProps {
  job: ImportJob
  localIndex: number
}

export function HistoryRow({ job, localIndex }: HistoryRowProps) {
  const [expanded, setExpanded] = useState(false)

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(job, null, 2))
      toast.success('JSON copied to clipboard')
    } catch (err) {
      toast.error('Failed to copy JSON')
    }
  }

  return (
    <>
      <tr
        onClick={() => setExpanded(!expanded)}
        className={cn(
          'border-b border-[var(--border-subtle)] transition-colors',
          'cursor-pointer hover:bg-[var(--bg-surface-raised)]',
          expanded && 'bg-[var(--bg-surface)]'
        )}
      >
        {/* S.No. */}
        <td className="py-3 px-4 text-body text-[var(--text-secondary)] tabular-nums">
          {localIndex + 1}
        </td>

        {/* Status */}
        <td className="py-3 px-4">
          <StatusBadge status={job.status} />
        </td>

        {/* Imported by + duration */}
        <td className="py-3 px-3">
          <div>
            <p className="text-body text-[var(--text-primary)]">{job.userEmail}</p>
            <p className="text-caption text-[var(--text-tertiary)]">
              {formatJobDuration(job.createdAt, job.completedAt)}
            </p>
          </div>
        </td>

        {/* Recordings count */}
        <td className="py-3 px-3">
          <div className="flex items-center gap-1.5">
            <FileAudio size={13} className="text-[var(--text-tertiary)] shrink-0" />
            <span className="text-body text-[var(--text-secondary)]">
              {job.fathomRecordingIds.length}
            </span>
          </div>
        </td>

        {/* Result */}
        <td className="py-3 px-3">
          <ResultCell job={job} />
        </td>

        {/* Started */}
        <td className="py-3 px-3">
          <div>
            <p className="text-body text-[var(--text-secondary)]">
              {formatShortDate(job.createdAt)}
            </p>
            <p className="text-caption text-[var(--text-tertiary)]">
              {formatTime(job.createdAt)}
            </p>
          </div>
        </td>

        {/* Expand indicator */}
        <td className="py-3 px-2 w-8">
          <ChevronRight
            size={14}
            className={cn(
              'text-[var(--text-tertiary)] transition-transform duration-200',
              expanded && 'rotate-90'
            )}
          />
        </td>
      </tr>

      {/* Expanded JSON details */}
      <AnimatePresence>
        {expanded && (
          <tr>
            <td colSpan={7} className="p-0">
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-6 py-4 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-body font-medium text-[var(--text-primary)]">
                      Full Record (JSON)
                    </h3>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCopyJson()
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-caption text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-raised)] transition-colors"
                    >
                      <Copy size={13} />
                      Copy JSON
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-[var(--text-secondary)] bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] rounded-lg p-4 overflow-x-auto">
                    {JSON.stringify(job, null, 2)}
                  </pre>
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  )
}
