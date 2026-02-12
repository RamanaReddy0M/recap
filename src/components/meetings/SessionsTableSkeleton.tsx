export function SessionsTableSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="h-12 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-raised)]" />
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="flex h-14 items-center gap-4 border-b border-[var(--border-subtle)] px-4 last:border-b-0"
        >
          <div className="h-4 w-4 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
          <div className="h-4 w-20 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
          <div className="h-4 w-12 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
          <div className="h-4 flex-1 max-w-[120px] rounded bg-[var(--bg-surface-raised)] animate-pulse" />
          <div className="h-4 w-6 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
          <div className="h-4 w-6 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
        </div>
      ))}
    </div>
  )
}
