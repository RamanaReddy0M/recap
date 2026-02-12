import { ChevronLeft, ChevronRight } from 'lucide-react'

export const PAGE_SIZES = [10, 25, 50, 100] as const

interface TablePaginationProps {
  page: number
  size: number
  total: number
  onPageChange: (page: number) => void
  onSizeChange: (size: number) => void
}

export function TablePagination({
  page,
  size,
  total,
  onPageChange,
  onSizeChange,
}: TablePaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / size))
  const startItem = total === 0 ? 0 : (page - 1) * size + 1
  const endItem = Math.min(page * size, total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-4 border-t border-[var(--border-subtle)]">
      <div className="flex items-center gap-4">
        <span className="text-sm text-[var(--text-secondary)] tabular-nums">
          Showing <span className="font-medium text-[var(--text-primary)]">{startItem}</span>–
          <span className="font-medium text-[var(--text-primary)]">{endItem}</span> of{' '}
          <span className="font-medium text-[var(--text-primary)]">{total}</span>
        </span>

        <div className="flex items-center gap-2">
          <span className="text-sm text-[var(--text-tertiary)]">Rows per page</span>
          <select
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            className="appearance-none bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-lg px-3 py-1.5 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-raised)] cursor-pointer outline-none focus:ring-2 focus:ring-[var(--accent)]/20 focus:border-[var(--accent)] transition-colors"
          >
            {PAGE_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-raised)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[var(--bg-surface)] disabled:hover:border-[var(--border-subtle)] transition-colors"
          title="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums min-w-[3rem] text-center">
            {page}
          </span>
          <span className="text-sm text-[var(--text-tertiary)]">of</span>
          <span className="text-sm font-medium text-[var(--text-primary)] tabular-nums min-w-[3rem] text-center">
            {totalPages}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-raised)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[var(--bg-surface)] disabled:hover:border-[var(--border-subtle)] transition-colors"
          title="Next page"
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
