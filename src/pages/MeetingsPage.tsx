import { useSearchParams } from 'react-router-dom'
import { MeetingsOverview } from '@/components/meetings/MeetingsOverview'
import { SessionsView } from '@/components/meetings/SessionsView'

export function MeetingsPage() {
  const [searchParams] = useSearchParams()

  const hasFilters =
    searchParams.has('title') ||
    searchParams.has('topSpeaker') ||
    searchParams.has('participantEmail')

  if (hasFilters) {
    return <SessionsView />
  }

  return <MeetingsOverview />
}
