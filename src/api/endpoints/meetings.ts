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

export type ExportFormat = 'md' | 'json' | 'pdf'

const EXPORT_MIME: Record<ExportFormat, string> = {
  md: 'text/markdown',
  json: 'application/json',
  pdf: 'application/pdf',
}

const EXPORT_EXT: Record<ExportFormat, string> = {
  md: 'md',
  json: 'json',
  pdf: 'pdf',
}

function buildExportFilename(title: string | undefined, format: ExportFormat): string {
  const ext = EXPORT_EXT[format]
  const now = new Date()
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '')
  const timePart = now.toTimeString().slice(0, 8).replace(/:/g, '')
  const stamp = `${datePart}-${timePart}`
  if (title && title.trim()) {
    const safe = title.trim().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
    return `meetings-${safe}-${stamp}.${ext}`
  }
  return `meetings-export-${stamp}.${ext}`
}

export async function exportMeetings(
  title?: string,
  format: ExportFormat = 'md'
): Promise<void> {
  const params = new URLSearchParams()
  if (title) params.set('title', title)
  params.set('format', format)

  const response = await api.get(API.paths.meetings.export, {
    params,
    responseType: 'blob',
  })

  // Content-Disposition is only visible to JS if the server sends
  // Access-Control-Expose-Headers: Content-Disposition (CORS).
  const disposition =
    (response.headers['content-disposition'] as string) ||
    (response.headers['Content-Disposition'] as string) ||
    ''
  const filenameMatch = disposition.match(/filename="?([^"]+)"?/)
  const fallbackName = buildExportFilename(title, format)
  const filename = filenameMatch?.[1]?.trim() ?? fallbackName

  const blob = new Blob([response.data as Blob], {
    type: EXPORT_MIME[format],
  })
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
