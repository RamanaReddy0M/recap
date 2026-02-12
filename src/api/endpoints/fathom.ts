import { api } from '../client'
import { API } from '../constants'
import type { AuthResponse, FathomRecordingsResponse } from '@/types/fathom'

export async function authenticate(fathomApiKey: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>(API.paths.fathom.authenticate, {
    fathomApiKey,
  })
  return data
}

export interface ListRecordingsParams {
  cursor?: string
  limit?: number
  size?: number
  createdAfter?: string
  createdBefore?: string
  calendarInviteesDomains?: string
  recordedBy?: string
  teams?: string
  calendarInviteesDomainsType?: string
  includeActionItems?: boolean
  includeCrmMatches?: boolean
  includeSummary?: boolean
  includeTranscript?: boolean
}

const DEFAULT_LIST_RECORDINGS_PARAMS: Pick<
  ListRecordingsParams,
  'includeSummary' | 'includeTranscript'
> = {
  includeSummary: true,
  includeTranscript: true,
}

export async function listRecordings(
  params?: ListRecordingsParams
): Promise<FathomRecordingsResponse> {
  const { data } = await api.get<FathomRecordingsResponse>(
    API.paths.fathom.recordings,
    { params: { ...DEFAULT_LIST_RECORDINGS_PARAMS, ...params } }
  )
  return data
}
