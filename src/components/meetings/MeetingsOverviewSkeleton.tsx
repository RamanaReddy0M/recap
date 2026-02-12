export function MeetingsOverviewSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
        >
          <div className="h-5 w-36 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-3" />
          <div className="h-3 w-48 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-2" />
          <div className="h-3 w-32 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-3" />
          <div className="h-3 w-20 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-2" />
          <div className="flex gap-[2px] mt-2" style={{ height: 32 }}>
            {Array.from({ length: 12 }).map((_, j) => (
              <div
                key={j}
                className="flex-1 bg-[var(--bg-surface-raised)] rounded-[2px]"
                style={{
                  height: `${Math.random() * 16 + 4}px`,
                }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
