import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  actionTo?: string
  onAction?: () => void
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-16 text-center">
      <Icon className="mb-4 h-12 w-12 text-[var(--text-disabled)]" />
      <h2 className="text-subheading text-[var(--text-secondary)]">{title}</h2>
      <p className="text-body mt-1 max-w-sm text-[var(--text-tertiary)]">
        {description}
      </p>
      {(actionLabel && (actionTo || onAction)) && (
        actionTo ? (
          <Button variant="primary" asChild className="mt-6">
            <Link to={actionTo}>{actionLabel}</Link>
          </Button>
        ) : (
          <Button variant="primary" className="mt-6" onClick={onAction}>
            {actionLabel}
          </Button>
        )
      )}
    </div>
  )
}
