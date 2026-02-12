export interface MeetingParticipant {
  name: string
  email: string
  role: string
}

export interface MeetingTranscript {
  sourceUserEmail: string
  recordingStartedAt: string
  content: string
}

export interface MeetingSummary {
  sourceUserEmail: string
  content: string
  keyPoints?: string[]
  actionItems?: string[]
}

export interface SpeakerCount {
  speaker: string
  count: number
}

export interface SpeakerStats {
  topSpeaker: string
  counts: SpeakerCount[]
}

export interface ImportedByEntry {
  email: string
  fathomRecordingId: string
  recordingStartedAt: string
  transcriptLength: number
  importedAt: string
}

export interface Meeting {
  id: string
  fathomMeetingId: string
  title: string
  subtitle?: string
  meetingPlatform: string
  meetingUrl: string
  scheduledStart: string
  actualStart: string
  actualEnd: string
  durationSeconds: number
  participants: MeetingParticipant[]
  transcript?: MeetingTranscript
  summary?: MeetingSummary
  speakerStats?: SpeakerStats
  importedBy: ImportedByEntry[]
  orgId: string
  status: string
  createdAt: string
  updatedAt: string
}

export interface MeetingsListResponse {
  items: Meeting[]
  total: number
  page: number
  size: number
}

export interface MonthlyCount {
  year: number
  month: number
  yearMonth: string
  count: number
}

export interface MeetingGroupStats {
  title: string
  sessionCount: number
  firstConductedAt: string
  lastConductedAt: string
  totalDurationMinutes: number
  averageDurationMinutes: number
  monthlyCounts: MonthlyCount[]
}

export interface GroupedStatsResponse {
  groups: MeetingGroupStats[]
}

export interface MeetingsByGroupResponse {
  groups: { title: string; meetings: Meeting[] }[]
  page: number
  size: number
  total: number
}

export interface MeetingFilterValues {
  titles: string[]
  speakers: string[]
  participants: string[]
}
