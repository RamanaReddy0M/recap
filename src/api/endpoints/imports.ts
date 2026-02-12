import { api } from '../client'
import { API } from '../constants'
import type {
  ImportJob,
  ImportJobsResponse,
  SubmitImportRequest,
  SubmitImportResponse,
} from '@/types/import'

export async function submitImport(
  recordingIds: string[]
): Promise<SubmitImportResponse> {
  const { data } = await api.post<SubmitImportResponse>(API.paths.import.base, {
    recordingIds,
  } as SubmitImportRequest)
  return data
}

export async function getImportJob(jobId: string): Promise<ImportJob> {
  const { data } = await api.get<ImportJob>(API.paths.import.job(jobId))
  return data
}

export interface ListImportJobsParams {
  q?: string
  status?: string
  sort?: string
  page?: number
  size?: number
}

export async function listImportJobs(
  params: ListImportJobsParams = {}
): Promise<ImportJobsResponse> {
  const { page = 1, size = 20, ...rest } = params
  const { data } = await api.get<ImportJobsResponse>(API.paths.import.jobs, {
    params: { page, size, ...rest },
  })
  return data
}
