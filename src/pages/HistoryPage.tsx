import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { History } from 'lucide-react'
import { listImportJobs } from '@/api'
import { HistoryFilters } from '@/components/history/HistoryFilters'
import { HistoryRow } from '@/components/history/HistoryRow'
import { HistoryTableSkeleton } from '@/components/history/HistoryTableSkeleton'
import { TablePagination, PAGE_SIZES } from '@/components/meetings/TablePagination'
import { EmptyState } from '@/components/meetings/EmptyState'
import type { ImportJobsResponse } from '@/types/import'

const DEFAULT_PAGE_SIZE = 50

export function HistoryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10) || 1)
  const sizeParam = Number(searchParams.get('size'))
  const size =
    PAGE_SIZES.includes(sizeParam as (typeof PAGE_SIZES)[number]) ? sizeParam : DEFAULT_PAGE_SIZE
  const status = searchParams.get('status') ?? ''
  const q = searchParams.get('q') ?? ''

  const [data, setData] = useState<ImportJobsResponse | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchJobs = useCallback(() => {
    setLoading(true)
    listImportJobs({
      page,
      size,
      status: status || undefined,
      q: q || undefined,
      sort: 'completed_at_desc',
    })
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false))
  }, [page, size, status, q])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const jobs = data?.items ?? []
  const total = data?.total ?? 0

  // Auto-poll if any job is running or pending
  const hasActiveJobs = jobs.some((j) => j.status === 'running' || j.status === 'pending')

  useEffect(() => {
    if (!hasActiveJobs) return
    const interval = setInterval(() => {
      fetchJobs()
    }, 3000)
    return () => clearInterval(interval)
  }, [hasActiveJobs, fetchJobs])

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

  const clearAll = useCallback(() => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev)
      next.delete('status')
      next.delete('q')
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

  const hasActiveFilters = Boolean(status || q)

  if (loading) return <HistoryTableSkeleton />

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col h-[calc(100vh-3.5rem-4rem)] max-h-[calc(100vh-3.5rem-4rem)] min-h-0"
    >
      {/* Header */}
      <div className="flex items-baseline gap-2 mb-5 shrink-0">
        <h1 className="text-heading text-[var(--text-primary)]">Import History</h1>
        <span className="text-body text-[var(--text-tertiary)]">· {total} total</span>
      </div>

      {/* Filters */}
      <HistoryFilters
        status={status}
        search={q}
        onFilterChange={setFilter}
        onClearAll={clearAll}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Table */}
      {jobs.length > 0 ? (
        <>
          <div className="flex-1 min-h-0 flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="flex-1 min-h-0 overflow-auto">
              <table className="w-full">
                <thead className="sticky top-0 z-10 bg-[var(--bg-surface-raised)] border-b border-[var(--border-default)]">
                  <tr>
                    <th className="text-left py-3 px-4 text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium w-16">
                      S.No.
                    </th>
                    <th className="text-left py-3 px-4 text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium w-24">
                      Status
                    </th>
                    <th className="text-left py-3 px-3 text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium">
                      Imported by
                    </th>
                    <th className="text-left py-3 px-3 text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium w-28">
                      Recordings
                    </th>
                    <th className="text-left py-3 px-3 text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium w-28">
                      Result
                    </th>
                    <th className="text-left py-3 px-3 text-caption text-[var(--text-tertiary)] uppercase tracking-wider font-medium w-28">
                      Started
                    </th>
                    <th className="w-8" />
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job, index) => (
                    <HistoryRow key={job.id} job={job} localIndex={index} />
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
          icon={History}
          title={hasActiveFilters ? 'No imports match your filters' : 'No imports yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your filters.'
              : 'Import recordings from the Recordings tab to see history here.'
          }
          actionLabel={hasActiveFilters ? 'Clear filters' : 'Go to Recordings →'}
          onAction={hasActiveFilters ? clearAll : () => navigate('/recordings')}
        />
      )}
    </motion.div>
  )
}
