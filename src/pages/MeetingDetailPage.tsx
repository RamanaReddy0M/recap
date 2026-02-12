import { useEffect, useState } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronDown, ChevronRight, Copy, Mic2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { getMeeting } from '@/api'
import { ParticipantChips } from '@/components/meetings/ParticipantChips'
import { SummarySection } from '@/components/meetings/SummarySection'
import { TranscriptViewer } from '@/components/meetings/TranscriptViewer'
import type { Meeting } from '@/types/meeting'
import { formatDateLong, formatDateTimeRange, formatDuration } from '@/lib/format'

function ExpandableSection({
  title,
  children,
  defaultExpanded = false,
  onCopy,
}: {
  title: string
  children: React.ReactNode
  defaultExpanded?: boolean
  onCopy?: () => void
}) {
  const [expanded, setExpanded] = useState(defaultExpanded)

  return (
    <div className="border border-[var(--border-subtle)] rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[var(--bg-surface-raised)] hover:bg-[var(--bg-surface-raised)]/80 transition-colors"
      >
        <div className="flex items-center gap-2">
          {expanded ? (
            <ChevronDown size={16} className="text-[var(--text-tertiary)]" />
          ) : (
            <ChevronRight size={16} className="text-[var(--text-tertiary)]" />
          )}
          <h4 className="text-caption uppercase tracking-wider text-[var(--text-tertiary)]">
            {title}
          </h4>
        </div>
        {onCopy && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onCopy()
            }}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-1 rounded hover:bg-[var(--bg-surface)] transition-colors"
            title={`Copy ${title.toLowerCase()}`}
          >
            <Copy size={14} />
          </button>
        )}
      </button>
      {expanded && <div className="px-4 py-3">{children}</div>}
    </div>
  )
}

export function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [meeting, setMeeting] = useState<Meeting | null>(null)
  const [loading, setLoading] = useState(true)

  const returnTo = searchParams.get('returnTo') || '/meetings'
  const scrollTo = searchParams.get('scrollTo')

  useEffect(() => {
    if (!id) return
    getMeeting(id)
      .then(setMeeting)
      .finally(() => setLoading(false))
  }, [id])

  if (!id || (!loading && !meeting)) {
    return (
      <div className="py-16 text-center">
        <p className="text-body text-[var(--text-tertiary)]">Meeting not found.</p>
        <button
          type="button"
          onClick={() => navigate(returnTo)}
          className="mt-4 flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      </div>
    )
  }

  if (loading || !meeting) {
    return (
      <div className="mx-auto max-w-[720px] space-y-6">
        <div className="h-8 w-64 rounded-md bg-[var(--bg-surface-raised)] animate-pulse" />
        <div className="h-4 w-full max-w-md rounded-md bg-[var(--bg-surface-raised)] animate-pulse" />
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-8 w-20 rounded-full bg-[var(--bg-surface-raised)] animate-pulse"
            />
          ))}
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-4 w-full rounded-md bg-[var(--bg-surface-raised)] animate-pulse"
            />
          ))}
        </div>
      </div>
    )
  }

  const dateTime = `${formatDateLong(meeting.actualStart)} · ${formatDateTimeRange(meeting.actualStart, meeting.actualEnd)} · ${formatDuration(meeting.durationSeconds)}`
  const topSpeaker = meeting.speakerStats?.topSpeaker ?? null

  const copyTranscript = async () => {
    if (!meeting.transcript?.content) {
      toast.error('No transcript available')
      return
    }
    try {
      await navigator.clipboard.writeText(meeting.transcript.content)
      toast.success('Transcript copied to clipboard')
    } catch {
      toast.error('Failed to copy transcript')
    }
  }

  const copySummary = async () => {
    if (!meeting.summary?.content) {
      toast.error('No summary available')
      return
    }
    try {
      let text = meeting.summary.content
      if (meeting.summary.keyPoints && meeting.summary.keyPoints.length > 0) {
        text += '\n\nKey points:\n' + meeting.summary.keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n')
      }
      if (meeting.summary.actionItems && meeting.summary.actionItems.length > 0) {
        text += '\n\nAction items:\n' + meeting.summary.actionItems.map((a, i) => `${i + 1}. ${a}`).join('\n')
      }
      await navigator.clipboard.writeText(text)
      toast.success('Summary copied to clipboard')
    } catch {
      toast.error('Failed to copy summary')
    }
  }

  const handleBack = () => {
    const url = new URL(returnTo, window.location.origin)
    if (scrollTo) {
      url.searchParams.set('scrollTo', scrollTo)
    }
    navigate(url.pathname + url.search)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="mx-auto max-w-[720px] space-y-6"
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleBack}
          className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-raised)] hover:border-[var(--border-default)] transition-colors"
          title="Back to table"
          aria-label="Back to table"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-display text-[var(--text-primary)]">{meeting.title}</h1>
      </div>

      <div className="text-body text-[var(--text-secondary)]">{dateTime}</div>

      {meeting.subtitle && (
        <div className="text-body text-[var(--text-primary)] leading-relaxed">
          {meeting.subtitle}
        </div>
      )}

      {(topSpeaker || meeting.participants.length > 0) && (
        <div className="space-y-4">
          {topSpeaker && (
            <div>
              <h3 className="text-caption uppercase tracking-wider text-[var(--text-tertiary)] border-b border-[var(--border-subtle)] pb-2 mb-3 flex items-center gap-2">
                <Mic2 size={14} />
                Top Speaker
              </h3>
              <p className="text-body text-[var(--text-primary)]">{topSpeaker}</p>
            </div>
          )}
          <div>
            <h3 className="text-caption uppercase tracking-wider text-[var(--text-tertiary)] border-b border-[var(--border-subtle)] pb-2 mb-3 flex items-center gap-2">
              <Users size={14} />
              Participants
            </h3>
            <ParticipantChips participants={meeting.participants} />
          </div>
        </div>
      )}

      <div className="space-y-3">
        {meeting.transcript && (
          <ExpandableSection title="Transcript" onCopy={copyTranscript}>
            <TranscriptViewer transcript={meeting.transcript} />
          </ExpandableSection>
        )}

        {meeting.summary && (
          <ExpandableSection title="Summary" onCopy={copySummary}>
            <SummarySection summary={meeting.summary} />
          </ExpandableSection>
        )}
      </div>

      {meeting.importedBy?.length && (
        <footer className="text-caption border-t border-[var(--border-subtle)] pt-6 text-[var(--text-tertiary)]">
          Imported by {meeting.importedBy.map((e) => e.email.split('@')[0]).join(', ')} · imported{' '}
          {formatDateLong(meeting.importedBy[0].importedAt)}
        </footer>
      )}
    </motion.article>
  )
}
