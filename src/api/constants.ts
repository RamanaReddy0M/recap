/**
 * API configuration and endpoint paths.
 * Single place for base URL and route strings.
 */

const getBaseURL = (): string =>
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

export const API = {
  getBaseURL,

  /** Paths (relative to base URL) */
  paths: {
    fathom: {
      authenticate: '/fathom/authenticate',
      recordings: '/fathom/recordings',
    },
    import: {
      base: '/import',
      job: (id: string) => `/import/${id}`,
      jobs: '/import/jobs',
    },
    meetings: {
      base: '/meetings',
      byId: (id: string) => `/meetings/${id}`,
      groupedStats: '/meetings/grouped-stats',
      filterValues: '/meetings/filter-values',
      export: '/meetings/export',
    },
  },
} as const
