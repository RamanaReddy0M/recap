export interface FathomParticipant {
  name: string
  email: string
  emailDomain?: string
  isExternal: boolean
}

export interface ImportedByEntry {
  email: string
  fathomRecordingId: string
  recordingStartedAt: string
  transcriptLength: number
  importedAt: string
}

export interface SpeakerCount {
  speaker: string
  count: number
}

export interface SpeakerStats {
  topSpeaker: string
  counts: SpeakerCount[]
}

export interface FathomRecording {
  recordingId: number
  title: string
  meetingTitle: string
  subtitle?: string
  url: string
  shareUrl: string
  scheduledStart: string
  scheduledEnd?: string
  recordingStart: string
  recordingEnd: string
  recordedByEmail: string
  recordedByName: string
  participantCount: number
  participants: FathomParticipant[]
  createdAt: string
  transcriptLanguage?: string
  alreadyImported: boolean
  importedBy?: ImportedByEntry[]
  speakerStats?: SpeakerStats
}

export interface FathomRecordingGroup {
  title: string
  recordings: FathomRecording[]
}

export interface FathomRecordingsResponse {
  groups: FathomRecordingGroup[]
  nextCursor: string
}

export interface AuthUser {
  email: string
  name: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}
