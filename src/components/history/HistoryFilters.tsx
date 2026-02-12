import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface HistoryFiltersProps {
  status: string
  search: string
  onFilterChange: (key: string, value: string) => void
  onClearAll: () => void
  hasActiveFilters: boolean
}

export function HistoryFilters({
  status,
  search,
  onFilterChange,
  onClearAll,
  hasActiveFilters,
}: HistoryFiltersProps) {
  const [searchInput, setSearchInput] = useState(search)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) {
        onFilterChange('q', searchInput)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [searchInput, search, onFilterChange])

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <select
        value={status}
        onChange={(e) => onFilterChange('status', e.target.value)}
        style={{
          color: status ? 'var(--text-primary)' : 'var(--text-secondary)',
          backgroundColor: status ? 'var(--bg-surface)' : 'var(--bg-surface)',
        }}
        className={cn(
          'appearance-none pl-3 pr-8 py-1.5 rounded-lg text-sm font-medium',
          'bg-[var(--bg-surface)] border border-[var(--border-subtle)]',
          'hover:bg-[var(--bg-surface-raised)]',
          'cursor-pointer outline-none focus:ring-1 focus:ring-[var(--accent)]',
          status && 'border-[var(--accent)]/50 bg-[var(--accent)]/10 font-semibold'
        )}
      >
        <option value="">All statuses</option>
        <option value="completed">Completed</option>
        <option value="failed">Failed</option>
        <option value="running">Running</option>
        <option value="pending">Pending</option>
      </select>

      <div className="relative flex-1 min-w-[200px] max-w-[280px]">
        <Search
          size={14}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
        />
        <input
          type="text"
          placeholder="Search by email..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full pl-8 pr-8 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] outline-none"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('')
              onFilterChange('q', '')
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-caption text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] flex items-center gap-1 px-2 py-1.5 rounded-md hover:bg-[var(--bg-surface-raised)] transition-colors"
        >
          <X size={12} />
          Clear
        </button>
      )}
    </div>
  )
}
