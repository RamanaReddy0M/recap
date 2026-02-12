export function HistoryTableSkeleton() {
  return (
    <div>
      <div className="h-6 w-48 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-5" />
      <div className="h-9 w-80 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-4" />
      <div className="rounded-xl border border-[var(--border-subtle)] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <th className="py-3 px-4 w-16">
                <div className="h-3 w-10 bg-[var(--bg-surface-raised)] rounded" />
              </th>
              <th className="py-3 px-4 w-24">
                <div className="h-3 w-12 bg-[var(--bg-surface-raised)] rounded" />
              </th>
              <th className="py-3 px-3">
                <div className="h-3 w-24 bg-[var(--bg-surface-raised)] rounded" />
              </th>
              <th className="py-3 px-3 w-28">
                <div className="h-3 w-16 bg-[var(--bg-surface-raised)] rounded" />
              </th>
              <th className="py-3 px-3 w-28">
                <div className="h-3 w-12 bg-[var(--bg-surface-raised)] rounded" />
              </th>
              <th className="py-3 px-3 w-28">
                <div className="h-3 w-16 bg-[var(--bg-surface-raised)] rounded" />
              </th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-b border-[var(--border-subtle)]">
                <td className="py-4 px-4">
                  <div className="h-4 w-6 bg-[var(--bg-surface-raised)] animate-pulse rounded" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-6 w-16 bg-[var(--bg-surface-raised)] animate-pulse rounded-md" />
                </td>
                <td className="py-4 px-3">
                  <div className="h-4 w-40 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-1" />
                  <div className="h-3 w-8 bg-[var(--bg-surface-raised)] animate-pulse rounded" />
                </td>
                <td className="py-4 px-3">
                  <div className="h-4 w-6 bg-[var(--bg-surface-raised)] animate-pulse rounded" />
                </td>
                <td className="py-4 px-3">
                  <div className="h-4 w-12 bg-[var(--bg-surface-raised)] animate-pulse rounded" />
                </td>
                <td className="py-4 px-3">
                  <div className="h-4 w-16 bg-[var(--bg-surface-raised)] animate-pulse rounded mb-1" />
                  <div className="h-3 w-14 bg-[var(--bg-surface-raised)] animate-pulse rounded" />
                </td>
                <td className="py-4 px-2" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
