import { Check, Loader2 } from 'lucide-react'
import type { ImportJob } from '@/types/import'

interface ResultCellProps {
  job: ImportJob
}

export function ResultCell({ job }: ResultCellProps) {
  const allSuccess = job.processed === job.total && job.failed === 0
  const hasFailed = job.failed > 0
  const isInProgress = job.status === 'running' || job.status === 'pending'

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-body text-[var(--text-secondary)] tabular-nums">
        {job.processed}/{job.total}
      </span>
      {allSuccess && job.status === 'completed' && (
        <Check size={14} className="text-emerald-400 shrink-0" />
      )}
      {hasFailed && (
        <span className="text-xs text-red-400">{job.failed} failed</span>
      )}
      {isInProgress && (
        <Loader2 size={13} className="text-blue-400 animate-spin shrink-0" />
      )}
    </div>
  )
}
