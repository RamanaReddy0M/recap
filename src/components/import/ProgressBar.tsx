import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  max: number
  completed?: boolean
  className?: string
}

export function ProgressBar({
  value,
  max,
  completed = false,
  className,
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0

  return (
    <div
      className={cn(
        'h-1 w-full overflow-hidden rounded-full bg-[var(--bg-surface-raised)]',
        className
      )}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-300 ease-out',
          completed ? 'bg-[var(--success)]' : 'bg-[var(--accent)]'
        )}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
