import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Search, Download, Loader2, ChevronDown } from 'lucide-react'
import { listMeetings, getFilterValues, exportMeetings, type ExportFormat } from '@/api'
import { MeetingFilters } from './MeetingFilters'
import { MeetingSessionRow } from './MeetingSessionRow'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { EmptyState } from './EmptyState'
import { SessionsTableSkeleton } from './SessionsTableSkeleton'
import { TablePagination, PAGE_SIZES } from './TablePagination'
import type { Meeting, MeetingFilterValues } from '@/types/meeting'

const DEFAULT_PAGE_SIZE = 50

export function SessionsView() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const title = searchParams.get('title') ?? ''
  const topSpeaker = searchParams.get('topSpeaker') ?? ''
  const participantEmail = searchParams.get('participantEmail') ?? ''
  const search = searchParams.get('search') ?? ''
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1)
  const sizeParam = Number(searchParams.get('size'))
  const size =
    PAGE_SIZES.includes(sizeParam as (typeof PAGE_SIZES)[number]) ? sizeParam : DEFAULT_PAGE_SIZE
  const scrollToId = searchParams.get('scrollTo')

  const [filterValues, setFilterValues] = useState<MeetingFilterValues | null>(
    null
  )
  const [data, setData] = useState<{
    groups: { title: string; meetings: Meeting[] }[]
    total: number
  } | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [exportingFormat, setExportingFormat] = useState<ExportFormat | null>(
    null
  )

  useEffect(() => {
    getFilterValues()
      .then(setFilterValues)
      .catch(() => setFilterValues(null))
  }, [])

  const fetchMeetings = useCallback(() => {
    setLoading(true)
    setError(null)
    listMeetings({
      page,
      size,
      ...(title && { title }),
      ...(topSpeaker && { topSpeaker }),
      ...(participantEmail && { participantEmail }),
      ...(search && { search }),
    })
      .then((res) => {
        setData({
          groups: res.groups ?? [],
          total: res.total ?? 0,
        })
        setError(null)
      })
      .catch((err) => {
        setData(null)
        setError(err instanceof Error ? err.message : 'Failed to load meetings')
      })
      .finally(() => setLoading(false))
  }, [page, size, title, topSpeaker, participantEmail, search])

  useEffect(() => {
    fetchMeetings()
  }, [fetchMeetings])

  const meetings = data?.groups?.flatMap((g) => g.meetings) ?? []
  const total = data?.total ?? 0

  // Auto-scroll to row when returning from detail page
  useEffect(() => {
    if (scrollToId && meetings.length > 0 && !loading) {
      const timer = setTimeout(() => {
        const row = document.querySelector(`[data-meeting-id="${scrollToId}"]`)
        if (row) {
          row.scrollIntoView({ behavior: 'smooth', block: 'center' })
          // Remove scrollTo param after scrolling
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev)
            next.delete('scrollTo')
            return next
          })
        }
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [scrollToId, meetings.length, loading, setSearchParams])

  const setFilter = useCallback(
    (key: string, value: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        next.set('page', '1')
        return next
      })
    },
    [setSearchParams]
  )

  const activeFilterCount = [topSpeaker, participantEmail, search].filter(
    Boolean
  ).length
  const clearAllFilters = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('topSpeaker')
      next.delete('participantEmail')
      next.delete('search')
      next.set('page', '1')
      return next
    })
  }, [setSearchParams])

  const setPage = useCallback(
    (p: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set('page', String(p))
        return next
      })
    },
    [setSearchParams]
  )

  const setSize = useCallback(
    (s: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set('size', String(s))
        next.set('page', '1')
        return next
      })
    },
    [setSearchParams]
  )

  const heading = title || 'Meetings'

  if (loading && meetings.length === 0) return <SessionsTableSkeleton />

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-body text-[var(--error)] mb-4">{error}</p>
        <button
          type="button"
          onClick={() => fetchMeetings()}
          className="px-4 py-2 rounded-lg bg-[var(--bg-surface-raised)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-[calc(100vh-3.5rem-4rem)] max-h-[calc(100vh-3.5rem-4rem)] min-h-0"
    >
      <div className="flex items-center justify-between gap-4 mb-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/meetings')}
            className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-raised)] hover:border-[var(--border-default)] transition-colors"
            title="Back to overview"
            aria-label="Back to overview"
          >
            <ArrowLeft size={18} />
          </button>
          <h1 className="text-heading text-[var(--text-primary)] truncate">{heading}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <p className="text-body text-[var(--text-secondary)]">
            {total} session{total !== 1 ? 's' : ''}
            {activeFilterCount > 0 && (
              <span className="text-[var(--text-tertiary)]"> · filtered</span>
            )}
          </p>
          {total > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={!!exportingFormat}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm',
                    'bg-transparent border border-[var(--border-subtle)]',
                    'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-raised)]',
                    'transition-colors duration-150',
                    'disabled:opacity-50 disabled:cursor-not-allowed'
                  )}
                >
                  {exportingFormat ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Download size={14} />
                  )}
                  Export
                  <ChevronDown size={14} className="opacity-60" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onSelect={() => {
                    setExportingFormat('md')
                    exportMeetings(title || undefined, 'md')
                      .finally(() => setExportingFormat(null))
                  }}
                >
                  Markdown (.md)
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    setExportingFormat('json')
                    exportMeetings(title || undefined, 'json')
                      .finally(() => setExportingFormat(null))
                  }}
                >
                  JSON
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    setExportingFormat('pdf')
                    exportMeetings(title || undefined, 'pdf')
                      .finally(() => setExportingFormat(null))
                  }}
                >
                  PDF
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <MeetingFilters
        filterValues={filterValues}
        topSpeaker={topSpeaker}
        participantEmail={participantEmail}
        search={search}
        onFilterChange={setFilter}
        onClearAll={clearAllFilters}
        activeCount={activeFilterCount}
      />

      {meetings.length > 0 ? (
        <>
          <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-[var(--bg-surface-raised)] border-b border-[var(--border-default)]">
                  <tr>
                    <th className="w-8 py-2.5 pl-4" />
                    <th className="w-12 py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      S.No.
                    </th>
                    <th className="w-28 py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      Date
                    </th>
                    <th className="py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      Subtitle
                    </th>
                    <th className="w-24 py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      Duration
                    </th>
                    <th className="py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider hidden lg:table-cell">
                      Top speaker
                    </th>
                    <th className="w-20 py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      Speakers
                    </th>
                    <th className="w-24 py-2.5 pr-4 text-left text-caption font-medium text-[var(--text-tertiary)] uppercase tracking-wider">
                      Participants
                    </th>
                    <th className="py-2.5 pr-4" />
                  </tr>
                </thead>
                <tbody>
                  {meetings.map((m, index) => (
                    <MeetingSessionRow key={m.id} meeting={m} localIndex={index} />
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="shrink-0">
            <TablePagination
              page={page}
              size={size}
              total={total}
              onPageChange={setPage}
              onSizeChange={setSize}
            />
          </div>
        </>
      ) : (
        <EmptyState
          icon={Search}
          title="No sessions found"
          description="Try adjusting your filters."
          actionLabel="Clear all filters"
          onAction={clearAllFilters}
        />
      )}
    </motion.div>
  )
}
