import type { MeetingTranscript } from '@/types/meeting'
import { cn } from '@/lib/utils'

interface TranscriptViewerProps {
  transcript: MeetingTranscript
  className?: string
}

export function TranscriptViewer({ transcript, className }: TranscriptViewerProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <p className="text-caption text-[var(--text-tertiary)]">
        Ctrl+F to search in transcript
      </p>
      <div
        className={cn(
          'text-body max-w-[65ch] leading-relaxed text-[var(--text-secondary)]',
          'whitespace-pre-wrap'
        )}
      >
        {transcript.content}
      </div>
    </div>
  )
}
