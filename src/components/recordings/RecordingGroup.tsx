import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2, ChevronDown } from 'lucide-react'
import { RecordingRow } from './RecordingRow'
import type { FathomRecordingGroup } from '@/types/fathom'
import { cn } from '@/lib/utils'

interface RecordingGroupProps {
  group: FathomRecordingGroup
  selectedIds: Set<number>
  onToggle: (recordingId: number) => void
}

export function RecordingGroup({
  group,
  selectedIds,
  onToggle,
}: RecordingGroupProps) {
  const allRecordings = group.recordings
  const allImported = allRecordings.length > 0 && allRecordings.every((r) => r.alreadyImported)
  const selectedInGroup = allRecordings.filter((r) => selectedIds.has(r.recordingId))
  const allSelected = allRecordings.length > 0 && selectedInGroup.length === allRecordings.length

  const [expanded, setExpanded] = useState(true)

  useEffect(() => {
    if (allImported) setExpanded(false)
  }, [allImported])

  const handleGroupCheck = () => {
    if (allSelected) {
      allRecordings.forEach((r) => onToggle(r.recordingId))
    } else {
      allRecordings.forEach((r) => {
        if (!selectedIds.has(r.recordingId)) onToggle(r.recordingId)
      })
    }
  }

  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-3 transition-colors duration-100 hover:bg-[var(--bg-surface-raised)]"
      >
        <ChevronDown
          className={cn(
            'h-5 w-5 shrink-0 text-[var(--text-tertiary)] transition-transform duration-200',
            !expanded && '-rotate-90'
          )}
        />
        <span className="text-subheading min-w-0 flex-1 text-left font-medium text-[var(--text-primary)]">
          {group.title}
        </span>
        <span className="text-caption shrink-0 text-[var(--text-tertiary)]">
          {group.recordings.length} recording{group.recordings.length !== 1 ? 's' : ''}
        </span>
        {allImported && (
          <div className="flex shrink-0 items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--success)]" />
            <span className="text-caption text-[var(--success)]">All imported</span>
          </div>
        )}
        <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              handleGroupCheck()
            }}
            className={cn(
              'flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors',
              allSelected
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-default)] bg-[var(--bg-surface-raised)] hover:border-[var(--text-tertiary)]'
            )}
            aria-label={allSelected ? 'Deselect all in group' : 'Select all in group'}
          >
            {allSelected && (
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="text-white">
                <path
                  d="M1.5 5L4 7.5L8.5 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden pl-7"
          >
            <div className="space-y-3 pb-2">
              {group.recordings.map((recording) => (
                <RecordingRow
                  key={recording.recordingId}
                  recording={recording}
                  selected={selectedIds.has(recording.recordingId)}
                  onToggle={() => onToggle(recording.recordingId)}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
