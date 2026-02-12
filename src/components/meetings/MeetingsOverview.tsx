import { useState, useMemo, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FileText, Search } from 'lucide-react'
import { getGroupedStats } from '@/api'
import { useDebounce } from '@/hooks/useDebounce'
import { MeetingGroupCard } from './MeetingGroupCard'
import { EmptyState } from './EmptyState'
import { MeetingsOverviewSkeleton } from './MeetingsOverviewSkeleton'
import { ActivityChart } from './ActivityChart'
import type { GroupedStatsResponse } from '@/types/meeting'

export function MeetingsOverview() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search, 300)
  const [data, setData] = useState<GroupedStatsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(true)
    getGroupedStats()
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setIsLoading(false))
  }, [])

  const filteredGroups = useMemo(() => {
    const groups = data?.groups ?? []
    if (!debouncedSearch) return groups
    return groups.filter((g) =>
      g.title.toLowerCase().includes(debouncedSearch.toLowerCase())
    )
  }, [data?.groups, debouncedSearch])

  const totalMeetings =
    data?.groups?.reduce((sum, g) => sum + g.sessionCount, 0) ?? 0

  if (isLoading) return <MeetingsOverviewSkeleton />

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-baseline gap-2">
          <h1 className="text-heading text-[var(--text-primary)]">Meetings</h1>
          <span className="text-body text-[var(--text-tertiary)]">
            · {totalMeetings} total
          </span>
        </div>
      </div>

      <div className="relative max-w-sm mb-5">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]"
        />
        <input
          type="text"
          placeholder="Filter meetings..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-body text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] outline-none"
        />
      </div>

      {filteredGroups.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <ActivityChart groups={filteredGroups} />
        </motion.div>
      )}

      {filteredGroups.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredGroups.map((g, i) => (
            <motion.div
              key={g.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <MeetingGroupCard group={g} />
            </motion.div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title={
            debouncedSearch
              ? 'No meetings match your filter'
              : 'No meetings imported yet'
          }
          description={
            debouncedSearch
              ? 'Try a different search term.'
              : 'Import recordings to see them here.'
          }
          actionLabel={debouncedSearch ? undefined : 'Go to Recordings'}
          actionTo={debouncedSearch ? undefined : '/recordings'}
        />
      )}
    </motion.div>
  )
}
