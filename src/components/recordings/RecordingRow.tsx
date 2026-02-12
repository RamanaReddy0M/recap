import { Users, Mic2, CheckCircle2, History } from 'lucide-react'
import type { FathomRecording } from '@/types/fathom'
import { formatDate, formatDurationMinutes, formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'

function parseDurationMinutes(rec: FathomRecording): number {
  const start = new Date(rec.recordingStart).getTime()
  const end = new Date(rec.recordingEnd).getTime()
  return Math.round((end - start) / (1000 * 60))
}

interface RecordingRowProps {
  recording: FathomRecording
  selected: boolean
  onToggle: () => void
}

export function RecordingRow({ recording, selected, onToggle }: RecordingRowProps) {
  const isImported = recording.alreadyImported
  const durationMin = parseDurationMinutes(recording)
  const speakerStats = recording.speakerStats
  const speakerCounts = speakerStats?.counts ?? []
  const importedBy = [...(recording.importedBy ?? [])].sort(
    (a, b) => new Date(b.importedAt).getTime() - new Date(a.importedAt).getTime()
  )
  const lastImport = importedBy[0]
  const topSpeakers = speakerCounts.slice(0, 5).map((c) => c.speaker)

  return (
    <div
      className={cn(
        'group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-all duration-150',
        selected && 'border-[var(--accent)]/40 bg-[var(--accent)]/[0.06]',
        !selected && 'hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-raised)]/80'
      )}
    >
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onToggle}
          className={cn(
            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border-2 transition-colors',
            isImported && !selected && 'border-[var(--text-tertiary)] bg-[var(--bg-surface-raised)]',
            selected && 'border-[var(--accent)] bg-[var(--accent)] text-white',
            !selected && !isImported && 'border-[var(--border-default)] bg-[var(--bg-base)] hover:border-[var(--accent)]'
          )}
          aria-checked={selected}
          role="checkbox"
        >
          {(selected || isImported) && (
            <svg width="12" height="12" viewBox="0 0 10 10" fill="none" className="text-white">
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

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start gap-2">
            <h3 className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-[var(--text-primary)]">
              {recording.subtitle ?? recording.title}
            </h3>
            {isImported && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--success)]/10 px-2 py-0.5 text-caption font-medium text-[var(--success)]">
                <CheckCircle2 className="h-3 w-3" />
                Imported
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-[var(--text-tertiary)]">
            <span>{formatDate(recording.recordingStart)}</span>
            <span aria-hidden>·</span>
            <span>{formatDurationMinutes(durationMin)}</span>
            <span aria-hidden>·</span>
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {recording.participantCount} participants
            </span>
            <span aria-hidden>·</span>
            <span>{recording.recordedByName}</span>
          </div>

          {(speakerStats?.topSpeaker || topSpeakers.length > 0) && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-caption text-[var(--text-tertiary)]">
                <Mic2 className="h-3.5 w-3.5" />
                <span className="font-medium text-[var(--text-secondary)]">
                  {speakerStats?.topSpeaker ? 'Top speaker' : 'Speakers'}:
                </span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {topSpeakers.map((name) => (
                  <span
                    key={name}
                    className={cn(
                      'rounded-md px-2 py-0.5 text-caption',
                      name === speakerStats?.topSpeaker
                        ? 'bg-[var(--accent-muted)] font-medium text-[var(--accent)]'
                        : 'bg-[var(--bg-surface-raised)] text-[var(--text-secondary)]'
                    )}
                  >
                    {name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {lastImport && (
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <History className="h-3.5 w-3.5 shrink-0 text-[var(--text-tertiary)]" />
              <span className="text-caption text-[var(--text-tertiary)]">
                {importedBy.length === 1 ? (
                  <>
                    Imported by {lastImport.email} on {formatDateTime(lastImport.importedAt)}
                  </>
                ) : (
                  <>
                    Imported {importedBy.length} times · last by {lastImport.email} on{' '}
                    {formatDateTime(lastImport.importedAt)}
                  </>
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
