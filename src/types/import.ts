export type ImportJobStatus = 'pending' | 'running' | 'completed' | 'failed'

export interface ImportJobError {
  recordingId: string
  error: string
}

export interface ImportJob {
  id: string
  userEmail: string
  orgId: string
  fathomRecordingIds: string[]
  status: ImportJobStatus
  total: number
  processed: number
  failed: number
  errors: ImportJobError[] | string[]
  createdAt: string
  completedAt?: string
}

export interface ImportJobsResponse {
  items: ImportJob[]
  total: number
  page: number
  size: number
}

export interface SubmitImportRequest {
  recordingIds: string[]
}

export interface SubmitImportResponse {
  jobId: string
}
