import type { SpeakerStats } from '@/types/meeting'
import { cn } from '@/lib/utils'

interface SpeakerChartProps {
  speakerStats: SpeakerStats
  maxBars?: number
}

export function SpeakerChart({
  speakerStats,
  maxBars = 8,
}: SpeakerChartProps) {
  const counts = speakerStats.counts.slice(0, maxBars)
  const maxCount = Math.max(...counts.map((c) => c.count), 1)

  return (
    <div className="space-y-1.5">
      {counts.map(({ speaker, count }) => (
        <div key={speaker} className="flex items-center gap-2">
          <span className="text-caption text-[var(--text-secondary)] truncate w-28">
            {speaker}
          </span>
          <div className="flex-1 h-5 rounded bg-[var(--bg-surface-raised)] overflow-hidden">
            <div
              className={cn(
                'h-full rounded',
                speaker === speakerStats.topSpeaker
                  ? 'bg-[var(--accent)]'
                  : 'bg-[var(--accent)]/40'
              )}
              style={{ width: `${(count / maxCount) * 100}%` }}
            />
          </div>
          <span className="text-caption tabular-nums text-[var(--text-tertiary)] w-10 text-right">
            {count.toLocaleString()}
          </span>
        </div>
      ))}
      {speakerStats.counts.length > maxBars && (
        <p className="text-caption text-[var(--text-disabled)] pt-0.5">
          +{speakerStats.counts.length - maxBars} more
        </p>
      )}
    </div>
  )
}
