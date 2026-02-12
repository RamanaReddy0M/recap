import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import { useDebounce } from '@/hooks/useDebounce'
import { FilterDropdown } from './FilterDropdown'
import type { MeetingFilterValues } from '@/types/meeting'

interface MeetingFiltersProps {
  filterValues: MeetingFilterValues | null
  topSpeaker: string
  participantEmail: string
  search: string
  onFilterChange: (key: string, value: string) => void
  onClearAll: () => void
  activeCount: number
}

export function MeetingFilters({
  filterValues,
  topSpeaker,
  participantEmail,
  search,
  onFilterChange,
  onClearAll,
  activeCount,
}: MeetingFiltersProps) {
  const [searchInput, setSearchInput] = useState(search)
  const debouncedSearch = useDebounce(searchInput, 300)

  useEffect(() => {
    setSearchInput(search)
  }, [search])

  useEffect(() => {
    if (debouncedSearch !== search) {
      onFilterChange('search', debouncedSearch)
    }
  }, [debouncedSearch])

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4 shrink-0">
      <div className="relative flex-1 min-w-[200px] max-w-[300px]">
        <Search
          size={14}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
        />
        <input
          type="text"
          placeholder="Search transcript, summary..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full pl-8 pr-8 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] outline-none"
        />
        {searchInput && (
          <button
            type="button"
            onClick={() => {
              setSearchInput('')
              onFilterChange('search', '')
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
          >
            <X size={14} />
          </button>
        )}
      </div>
      <FilterDropdown
        label="Speaker"
        value={topSpeaker}
        options={filterValues?.speakers ?? []}
        placeholder="All speakers"
        onChange={(v) => onFilterChange('topSpeaker', v)}
      />
      <FilterDropdown
        label="Participant"
        value={participantEmail}
        options={filterValues?.participants ?? []}
        placeholder="All participants"
        onChange={(v) => onFilterChange('participantEmail', v)}
      />
      {activeCount > 0 && (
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
