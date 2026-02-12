import { useState } from 'react'
import { ChevronDown, ChevronRight, Copy, Mic2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { ParticipantChips } from './ParticipantChips'
import { SummarySection } from './SummarySection'
import { SpeakerChart } from './SpeakerChart'
import { TranscriptViewer } from './TranscriptViewer'
import type { Meeting } from '@/types/meeting'
import { formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'

interface MeetingExpandedDetailProps {
  meeting: Meeting
}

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

export function MeetingExpandedDetail({ meeting }: MeetingExpandedDetailProps) {
  const importedBy = meeting.importedBy?.[0]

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
      // Copy summary content (plain text, markdown will be copied as-is)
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

  return (
    <div className="space-y-4 px-4 pb-4 pt-2">
      {meeting.subtitle && (
        <div className="text-body text-[var(--text-primary)] leading-relaxed pb-2">
          {meeting.subtitle}
        </div>
      )}
      <div className="space-y-3">
        {meeting.transcript && (
          <ExpandableSection
            title="Transcript"
            onCopy={copyTranscript}
          >
            <TranscriptViewer transcript={meeting.transcript} />
          </ExpandableSection>
        )}

        {meeting.summary && (
          <ExpandableSection
            title="Summary"
            onCopy={copySummary}
          >
            <SummarySection summary={meeting.summary} />
          </ExpandableSection>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        <div>
          <h4 className="text-caption uppercase tracking-wider text-[var(--text-tertiary)] border-b border-[var(--border-subtle)] pb-2 mb-3 flex items-center gap-2">
            <Users size={14} />
            Participants
          </h4>
          <ParticipantChips participants={meeting.participants} />
        </div>
        {meeting.speakerStats && (
          <div>
            <h4 className="text-caption uppercase tracking-wider text-[var(--text-tertiary)] border-b border-[var(--border-subtle)] pb-2 mb-3 flex items-center gap-2">
              <Mic2 size={14} />
              Top speakers
            </h4>
            <SpeakerChart speakerStats={meeting.speakerStats} />
          </div>
        )}
      </div>

      {importedBy && (
        <footer className="text-caption text-[var(--text-tertiary)] border-t border-[var(--border-subtle)] pt-3">
          Imported by {importedBy.email} · {formatShortDate(importedBy.importedAt)}{' '}
          · {(importedBy.transcriptLength ?? 0).toLocaleString()} chars
          {meeting.meetingUrl && (
            <>
              {' '}
              ·{' '}
              <a
                href={meeting.meetingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--accent)] hover:underline"
              >
                Fathom ↗
              </a>
            </>
          )}
        </footer>
      )}
    </div>
  )
}
