import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { MeetingParticipant } from '@/types/meeting'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

interface ParticipantChipsProps {
  participants: MeetingParticipant[]
  className?: string
}

export function ParticipantChips({ participants, className }: ParticipantChipsProps) {
  return (
    <TooltipProvider delayDuration={500}>
      <div className={cn('flex flex-wrap gap-2', className)}>
        {participants.map((p) => (
          <Tooltip key={p.email}>
            <TooltipTrigger asChild>
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-surface-raised)] px-3 py-1 text-caption text-[var(--text-primary)]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--bg-surface-overlay)] text-[10px] font-medium text-[var(--text-secondary)]">
                  {getInitials(p.name)}
                </span>
                {p.name}
              </span>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="text-xs">
              {p.email}
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
