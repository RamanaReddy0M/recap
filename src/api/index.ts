/**
 * API layer — single entry for all HTTP calls.
 * Client and interceptors: ./client
 * Endpoints: ./endpoints/* (fathom, imports, meetings)
 */

export { api } from './client'
export { API } from './constants'

export {
  authenticate,
  listRecordings,
  type ListRecordingsParams,
} from './endpoints/fathom'

export {
  submitImport,
  getImportJob,
  listImportJobs,
  type ListImportJobsParams,
} from './endpoints/imports'

export {
  listMeetings,
  getMeeting,
  getGroupedStats,
  getFilterValues,
  exportMeetings,
  type ListMeetingsParams,
  type ExportFormat,
} from './endpoints/meetings'
