import ReactMarkdown from 'react-markdown'
import type { MeetingSummary } from '@/types/meeting'
import { cn } from '@/lib/utils'

interface SummarySectionProps {
  summary: MeetingSummary
  className?: string
}

export function SummarySection({ summary, className }: SummarySectionProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <div className="text-body prose prose-invert max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-0">
        <ReactMarkdown>{summary.content}</ReactMarkdown>
      </div>
      {summary.keyPoints && summary.keyPoints.length > 0 && (
        <div>
          <h4 className="text-subheading mb-2 text-[var(--text-primary)]">
            Key points
          </h4>
          <ul className="text-body list-disc space-y-1 pl-5 text-[var(--text-secondary)]">
            {summary.keyPoints.map((point, i) => (
              <li key={i}>{point}</li>
            ))}
          </ul>
        </div>
      )}
      {summary.actionItems && summary.actionItems.length > 0 && (
        <div>
          <h4 className="text-subheading mb-2 text-[var(--text-primary)]">
            Action items
          </h4>
          <ul className="text-body space-y-1.5 text-[var(--text-secondary)]">
            {summary.actionItems.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 inline-block h-4 w-4 shrink-0 rounded border border-[var(--border-default)] bg-[var(--bg-surface)]" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
