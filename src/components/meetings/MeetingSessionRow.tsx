import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, Copy, Mic2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { MeetingExpandedDetail } from './MeetingExpandedDetail'
import type { Meeting } from '@/types/meeting'
import { formatShortDate, formatDuration } from '@/lib/format'
import { cn } from '@/lib/utils'

interface MeetingSessionRowProps {
  meeting: Meeting
  localIndex: number
}

export function MeetingSessionRow({ meeting, localIndex }: MeetingSessionRowProps) {
  const [expanded, setExpanded] = useState(false)
  const topSpeaker = meeting.speakerStats?.topSpeaker ?? '—'
  const speakerCount = meeting.speakerStats?.counts?.length ?? 0
  const participantCount = meeting.participants?.length ?? 0

  const copyEntireRecord = async () => {
    const record = {
      'Title': meeting.title,
      'Subtitle': meeting.subtitle || '—',
      'Date': formatShortDate(meeting.actualStart),
      'Duration': formatDuration(meeting.durationSeconds),
      'Top speaker': topSpeaker,
      'Speakers': speakerCount,
      'Participants': participantCount,
      'Meeting platform': meeting.meetingPlatform,
      'Meeting URL': meeting.meetingUrl || '—',
      'Status': meeting.status,
      'Summary': meeting.summary?.content || '—',
      'Transcript': meeting.transcript?.content || '—',
    }
    const text = Object.entries(record)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n')
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Record copied to clipboard')
    } catch {
      toast.error('Failed to copy record')
    }
  }

  return (
    <>
      <tr
        data-meeting-id={meeting.id}
        className={cn(
          'border-b border-[var(--border-subtle)] transition-colors',
          expanded && 'bg-[var(--bg-surface-raised)]/50'
        )}
      >
        <td className="w-8 py-2 pl-4">
          <button
            type="button"
            onClick={() => setExpanded((e) => !e)}
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-0.5"
            aria-expanded={expanded}
          >
            {expanded ? (
              <ChevronDown size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
        </td>
        <td className="py-3 pr-4 text-caption text-[var(--text-secondary)] whitespace-nowrap text-center w-12">
          {localIndex + 1}
        </td>
        <td className="py-3 pr-4 text-caption text-[var(--text-secondary)] whitespace-nowrap w-28">
          {formatShortDate(meeting.actualStart)}
        </td>
        <td className="py-3 pr-4 text-[10px] text-[var(--text-tertiary)] max-w-[240px]">
          {meeting.subtitle ? (
            <div className="line-clamp-2 leading-tight" title={meeting.subtitle}>
              {meeting.subtitle}
            </div>
          ) : (
            <span className="text-[var(--text-disabled)]">—</span>
          )}
        </td>
        <td className="py-3 pr-4 text-caption text-[var(--text-secondary)] whitespace-nowrap w-24">
          {formatDuration(meeting.durationSeconds)}
        </td>
        <td className="py-3 pr-4 text-caption text-[var(--text-primary)] max-w-[160px] truncate hidden lg:table-cell" title={topSpeaker !== '—' ? topSpeaker : undefined}>
          {topSpeaker}
        </td>
        <td className="py-3 pr-4 text-caption text-[var(--text-secondary)]">
          <span className="flex items-center gap-1">
            <Mic2 size={12} />
            {speakerCount}
          </span>
        </td>
        <td className="py-3 pr-4 text-caption text-[var(--text-secondary)]">
          <span className="flex items-center gap-1">
            <Users size={12} />
            {participantCount}
          </span>
        </td>
        <td className="py-3 pr-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                copyEntireRecord()
              }}
              className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-1 rounded hover:bg-[var(--bg-surface-raised)] transition-colors"
              title="Copy entire record"
            >
              <Copy size={14} />
            </button>
            <Link
              to={`/meetings/${meeting.id}?returnTo=${encodeURIComponent(window.location.pathname + window.location.search)}&scrollTo=${meeting.id}`}
              className="text-caption text-[var(--accent)] hover:underline"
              onClick={(e) => e.stopPropagation()}
            >
              View
            </Link>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <td colSpan={9} className="p-0 align-top">
            <MeetingExpandedDetail meeting={meeting} />
          </td>
        </tr>
      )}
    </>
  )
}
