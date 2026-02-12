import { useState, useCallback, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { History, Video } from 'lucide-react'
import { listRecordings, listImportJobs, submitImport } from '@/api'
import { RecordingGroup } from '@/components/recordings/RecordingGroup'
import { SelectionBar } from '@/components/recordings/SelectionBar'
import { Button } from '@/components/ui/button'
import { DatePickerField } from '@/components/ui/date-picker-field'
import { useAuthStore } from '@/stores/authStore'
import { useImportStore } from '@/stores/importStore'
import {
  formatDateTime,
  dateToISO,
  todayISO,
  toCreatedAfter,
  toCreatedBefore,
} from '@/lib/format'
import type { FathomRecording, FathomRecordingGroup } from '@/types/fathom'
import type { ImportJob } from '@/types/import'

const DEFAULT_PAGE_SIZE = 1000

const pageVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  },
}

const FALLBACK_FROM_DATE = '2014-01-01'

function getDefaultDateRange(lastImport: ImportJob | null): { from: string; to: string } {
  const to = todayISO()
  if (lastImport?.completedAt) {
    const d = new Date(lastImport.completedAt)
    return {
      from: dateToISO(d),
      to,
    }
  }
  return {
    from: FALLBACK_FROM_DATE,
    to,
  }
}

export function RecordingsPage() {
  const user = useAuthStore((s) => s.user)
  const [groups, setGroups] = useState<FathomRecordingGroup[]>([])
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [importing, setImporting] = useState(false)
  const [lastImport, setLastImport] = useState<ImportJob | null>(null)
  const [dateFrom, setDateFrom] = useState<string>('')
  const [dateTo, setDateTo] = useState<string>('')
  const navigate = useNavigate()
  const location = useLocation()

  const setDatesAfterLastImport = useCallback(() => {
    if (!user?.email) return
    listImportJobs({
      q: user.email,
      status: 'completed',
      sort: 'completed_at_desc',
      page: 1,
      size: 1,
    })
      .then((res) => {
        const job = res.items?.[0]
        if (job?.completedAt) setLastImport(job)
        else setLastImport(null)
        const range = getDefaultDateRange(job?.completedAt ? job : null)
        setDateFrom(range.from)
        setDateTo(range.to)
      })
      .catch(() => {
        setLastImport(null)
        const range = getDefaultDateRange(null)
        setDateFrom(range.from)
        setDateTo(range.to)
      })
  }, [user?.email])

  const setDatesFullRange = useCallback(() => {
    setDateFrom(FALLBACK_FROM_DATE)
    setDateTo(todayISO())
  }, [])

  const fetchRecordings = useCallback(
    async (cursor?: string, createdAfter?: string, createdBefore?: string) => {
      const isLoadMore = !!cursor
      if (isLoadMore) setLoadingMore(true)
      else setLoading(true)
      try {
        const res = await listRecordings({
          cursor,
          size: DEFAULT_PAGE_SIZE,
          limit: DEFAULT_PAGE_SIZE,
          ...(createdAfter && { createdAfter }),
          ...(createdBefore && { createdBefore }),
        })
        if (isLoadMore) {
          setGroups((prev) => [...prev, ...res.groups])
        } else {
          setGroups(res.groups)
        }
        setNextCursor(res.nextCursor || null)
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    []
  )

  useEffect(() => {
    if (!user?.email || location.pathname !== '/recordings') return
    listImportJobs({
      q: user.email,
      status: 'completed',
      sort: 'completed_at_desc',
      page: 1,
      size: 1,
    })
      .then((res) => {
        const job = res.items?.[0]
        if (job?.completedAt) setLastImport(job)
        else setLastImport(null)
        const range = getDefaultDateRange(job?.completedAt ? job : null)
        setDateFrom(range.from)
        setDateTo(range.to)
      })
      .catch(() => {
        setLastImport(null)
        const range = getDefaultDateRange(null)
        setDateFrom(range.from)
        setDateTo(range.to)
      })
  }, [user?.email, location.pathname])

  useEffect(() => {
    if (!dateFrom || !dateTo) return
    fetchRecordings(
      undefined,
      toCreatedAfter(dateFrom),
      toCreatedBefore(dateTo)
    )
  }, [dateFrom, dateTo])

  const toggleSelection = useCallback((recordingId: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(recordingId)) next.delete(recordingId)
      else next.add(recordingId)
      return next
    })
  }, [])

  const deselectAll = useCallback(() => setSelectedIds(new Set()), [])

  const setSelectedRecordings = useImportStore((s) => s.setSelectedRecordings)

  const importableRecordings = ((): FathomRecording[] => {
    const out: FathomRecording[] = []
    groups.forEach((g) => {
      g.recordings.forEach((r) => {
        if (selectedIds.has(r.recordingId)) out.push(r)
      })
    })
    return out
  })()

  const importableCount = importableRecordings.length

  const handleImport = useCallback(async () => {
    if (importableCount === 0) return
    setImporting(true)
    try {
      setSelectedRecordings(importableRecordings)
      const ids = importableRecordings.map((r) => String(r.recordingId))
      const { jobId } = await submitImport(ids)
      setSelectedIds(new Set())
      navigate(`/import/${jobId}`, { replace: true })
    } finally {
      setImporting(false)
    }
  }, [importableCount, importableRecordings, setSelectedRecordings, navigate])

  const totalRecordingsCount = groups.reduce(
    (acc, g) => acc + g.recordings.length,
    0
  )

  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <div>
        <h1 className="text-heading text-[var(--text-primary)]">
          Import recordings
          {!loading && groups.length > 0 && (
            <span className="text-[var(--text-tertiary)] font-normal">
              {' '}
              · {totalRecordingsCount} recording{totalRecordingsCount !== 1 ? 's' : ''}
            </span>
          )}
        </h1>
        <p className="text-body mt-1 text-[var(--text-secondary)]">
          Select meetings to import into your org's knowledge base.
        </p>
        {lastImport?.completedAt && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-muted)]/50 px-3 py-2">
            <History className="h-4 w-4 shrink-0 text-[var(--accent)]" />
            <span className="text-caption font-medium text-[var(--text-secondary)]">
              Last import
            </span>
            <span className="text-caption text-[var(--text-primary)]">
              {formatDateTime(lastImport.completedAt)}
            </span>
          </div>
        )}
      </div>

      {(dateFrom || dateTo) && (
        <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2">
          <span className="text-caption text-[var(--text-tertiary)]">
            Date range
          </span>
          <DatePickerField
            label="From"
            value={dateFrom}
            onChange={setDateFrom}
            placeholder="From date"
            toDate={dateTo ? new Date(dateTo + 'T12:00:00') : undefined}
          />
          <DatePickerField
            label="To"
            value={dateTo}
            onChange={setDateTo}
            placeholder="To date"
            fromDate={dateFrom ? new Date(dateFrom + 'T12:00:00') : undefined}
          />
          <Button
            type="button"
            variant="ghost"
            onClick={setDatesAfterLastImport}
            className="text-caption text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          >
            After last import
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={setDatesFullRange}
            className="text-caption text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
          >
            Full range (since Fathom)
          </Button>
        </div>
      )}

      {loading && groups.length === 0 ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            >
              <div className="mb-3 flex items-center gap-3">
                <div className="h-5 w-5 shrink-0 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
                <div className="h-4 w-32 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
                <div className="h-3 w-20 rounded bg-[var(--bg-surface-raised)] animate-pulse" />
              </div>
              <div className="space-y-2 pl-8">
                <div className="h-10 w-full max-w-md rounded-lg bg-[var(--bg-surface-raised)] animate-pulse" />
                <div className="h-3 w-3/4 max-w-xs rounded bg-[var(--bg-surface-raised)] animate-pulse" />
                <div className="h-10 w-full max-w-sm rounded-lg bg-[var(--bg-surface-raised)] animate-pulse" />
                <div className="h-3 w-2/3 max-w-[200px] rounded bg-[var(--bg-surface-raised)] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      ) : groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <Video className="mb-4 h-12 w-12 text-[var(--text-disabled)]" />
          <h2 className="text-subheading text-[var(--text-secondary)]">
            No recordings found
          </h2>
          <p className="text-body mt-1 max-w-sm text-[var(--text-tertiary)]">
            Your Fathom recordings will appear here.
          </p>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {groups.map((group) => (
              <RecordingGroup
                key={group.title}
                group={group}
                selectedIds={selectedIds}
                onToggle={toggleSelection}
              />
            ))}
          </div>

          {nextCursor && (
            <div className="flex justify-center pt-4">
              <Button
                variant="secondary"
                onClick={() =>
                  fetchRecordings(
                    nextCursor,
                    toCreatedAfter(dateFrom),
                    toCreatedBefore(dateTo)
                  )
                }
                disabled={loadingMore}
              >
                {loadingMore ? 'Loading…' : 'Load more'}
              </Button>
            </div>
          )}
        </>
      )}

      <SelectionBar
        count={importableCount}
        onDeselectAll={deselectAll}
        onImport={handleImport}
        importing={importing}
      />
    </motion.div>
  )
}
