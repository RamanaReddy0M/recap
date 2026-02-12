import { CheckCircle2, Clock, Loader2, XCircle, HelpCircle } from 'lucide-react'
import type { ImportJobStatus } from '@/types/import'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: ImportJobStatus | string
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = {
    completed: {
      icon: CheckCircle2,
      label: 'Done',
      className: 'bg-emerald-500/10 text-emerald-400',
    },
    failed: {
      icon: XCircle,
      label: 'Failed',
      className: 'bg-red-500/10 text-red-400',
    },
    running: {
      icon: Loader2,
      label: 'Running',
      className: 'bg-blue-500/10 text-blue-400',
      iconClassName: 'animate-spin',
    },
    pending: {
      icon: Clock,
      label: 'Pending',
      className: 'bg-zinc-500/10 text-zinc-400',
    },
  }[status as ImportJobStatus] ?? {
    icon: HelpCircle,
    label: status,
    className: 'bg-zinc-500/10 text-zinc-400',
  }

  const Icon = config.icon

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium',
        config.className
      )}
    >
      <Icon size={13} className={config.iconClassName} />
      {config.label}
    </span>
  )
}
