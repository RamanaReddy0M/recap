import { Check, GitMerge, Loader2, XCircle, Hourglass } from 'lucide-react'
import type { ImportJobStatus } from '@/types/import'
import { cn } from '@/lib/utils'

interface ImportItemStatusProps {
  title: string
  recordedBy?: string
  status: ImportJobStatus | 'imported' | 'merged' | 'failed'
  error?: string
}

const statusConfig: Record<
  string,
  { icon: React.ElementType; label: string; className: string }
> = {
  pending: {
    icon: Hourglass,
    label: 'Pending',
    className: 'text-[var(--text-disabled)]',
  },
  running: {
    icon: Loader2,
    label: 'Processing...',
    className: 'text-[var(--text-secondary)]',
  },
  imported: {
    icon: Check,
    label: 'Imported',
    className: 'text-[var(--success)]',
  },
  merged: {
    icon: GitMerge,
    label: 'Merged',
    className: 'text-[var(--accent)]',
  },
  failed: {
    icon: XCircle,
    label: 'Failed',
    className: 'text-[var(--error)]',
  },
  completed: {
    icon: Check,
    label: 'Imported',
    className: 'text-[var(--success)]',
  },
}

export function ImportItemStatus({
  title,
  recordedBy,
  status,
  error,
}: ImportItemStatusProps) {
  const config = statusConfig[status] ?? statusConfig.pending
  const Icon = config.icon

  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 rounded-lg py-2 text-sm',
        config.className
      )}
      title={error}
    >
      <div className="min-w-0 flex-1">
        <span className="font-medium">
          {title}
          {recordedBy && ` (${recordedBy})`}
        </span>
      </div>
      <span className="flex shrink-0 items-center gap-1.5">
        {status === 'running' ? (
          <Icon className="h-4 w-4 animate-spin" />
        ) : (
          <Icon className="h-4 w-4" />
        )}
        {config.label}
      </span>
    </div>
  )
}
