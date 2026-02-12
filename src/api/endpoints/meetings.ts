import { api } from '../client'
import { API } from '../constants'
import { toast } from 'sonner'
import type {
  Meeting,
  GroupedStatsResponse,
  MeetingsByGroupResponse,
  MeetingFilterValues,
} from '@/types/meeting'

export interface ListMeetingsParams {
  page?: number
  size?: number
  title?: string
  participantEmail?: string
  topSpeaker?: string
  search?: string
}

export async function listMeetings(
  params: ListMeetingsParams = {}
): Promise<MeetingsByGroupResponse> {
  const { page = 1, size = 10, ...rest } = params
  const { data } = await api.get<MeetingsByGroupResponse>(
    API.paths.meetings.base,
    { params: { page, size, ...rest } }
  )
  return data
}

export async function getGroupedStats(): Promise<GroupedStatsResponse> {
  const { data } = await api.get<GroupedStatsResponse>(
    API.paths.meetings.groupedStats
  )
  return data
}

export async function getFilterValues(): Promise<MeetingFilterValues> {
  const { data } = await api.get<MeetingFilterValues>(
    API.paths.meetings.filterValues
  )
  return data
}

export async function exportMeetings(title?: string): Promise<void> {
  const params = new URLSearchParams()
  if (title) params.set('title', title)

  const response = await api.get(API.paths.meetings.export, {
    params,
    responseType: 'blob',
  })

  const disposition =
    (response.headers['content-disposition'] as string) || ''
  const filenameMatch = disposition.match(/filename="?([^"]+)"?/)
  const filename = filenameMatch?.[1] ?? 'meetings-export.md'

  const blob = new Blob([response.data as Blob], { type: 'text/markdown' })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  window.URL.revokeObjectURL(url)

  toast.success('Export downloaded', { description: filename, duration: 3000 })
}

export async function getMeeting(id: string): Promise<Meeting> {
  const { data } = await api.get<Meeting>(API.paths.meetings.byId(id))
  return data
}
