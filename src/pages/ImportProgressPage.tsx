import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react'
import { getImportJob } from '@/api'
import { usePolling } from '@/hooks/usePolling'
import { useImportStore } from '@/stores/importStore'
import { formatDate } from '@/lib/format'
import type { ImportJob } from '@/types/import'
import { cn } from '@/lib/utils'

type RecordingStatus = 'pending' | 'done' | 'failed'

function getRecordingStatus(
  _recordingId: string,
  job: ImportJob,
  index: number
): RecordingStatus {
  if (index < job.processed) return 'done'
  if (job.status === 'failed' && index >= job.processed) return 'failed'
  return 'pending'
}

export function ImportProgressPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const [job, setJob] = useState<ImportJob | null>(null)
  const [loading, setLoading] = useState(true)
  const { selectedRecordings } = useImportStore()

  const fetchJob = async () => {
    if (!jobId) return
    try {
      const data = await getImportJob(jobId)
      setJob(data)
    } catch {
      setJob(null)
    } finally {
      setLoading(false)
    }
  }

  usePolling(fetchJob, 2000, !!jobId && (job?.status === 'pending' || job?.status === 'running'))

  useEffect(() => {
    if (jobId) fetchJob()
  }, [jobId])

  if (!jobId || (!loading && !job)) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <p className="text-body text-[var(--text-tertiary)]">Job not found.</p>
        <Link
          to="/recordings"
          className="mt-4 text-sm font-medium text-[var(--accent)] hover:underline"
        >
          Back to recordings
        </Link>
      </div>
    )
  }

  if (loading && !job) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="w-full max-w-lg space-y-6 rounded-2xl bg-[var(--bg-surface)] p-8">
          <div className="h-8 w-48 mx-auto rounded bg-[var(--bg-surface-raised)] animate-pulse" />
          <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-raised)]" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-lg bg-[var(--bg-surface-raised)] animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const total = job?.total ?? 0
  const processed = job?.processed ?? 0
  const recordingIds = job?.fathomRecordingIds ?? []
  const isComplete = job?.status === 'completed' || job?.status === 'failed'

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-lg"
      >
        <div className="rounded-2xl bg-[var(--bg-surface)] p-8">
          {/* Header */}
          <div className="mb-6 text-center">
            {job?.status === 'completed' ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.3 }}
              >
                <CheckCircle2
                  className="mx-auto mb-3 h-10 w-10 text-[var(--success)]"
                />
                <h1 className="text-heading text-[var(--text-primary)]">
                  Import complete
                </h1>
              </motion.div>
            ) : job?.status === 'failed' ? (
              <>
                <XCircle className="mx-auto mb-3 h-10 w-10 text-[var(--error)]" />
                <h1 className="text-heading text-[var(--text-primary)]">
                  Import failed
                </h1>
              </>
            ) : (
              <>
                <Loader2 className="mx-auto mb-3 h-10 w-10 animate-spin text-[var(--accent)]" />
                <h1 className="text-heading text-[var(--text-primary)]">
                  Importing recordings
                </h1>
              </>
            )}
          </div>

          {/* Progress bar */}
          <div className="mb-2">
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-surface-raised)]">
              <motion.div
                className={cn(
                  'h-full rounded-full',
                  job?.status === 'completed'
                    ? 'bg-[var(--success)]'
                    : 'bg-[var(--accent)]'
                )}
                initial={{ width: 0 }}
                animate={{
                  width: total > 0 ? `${(processed / total) * 100}%` : 0,
                }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <p className="text-caption mt-2 text-center text-[var(--text-tertiary)]">
              {processed} of {total} recordings processed
            </p>
          </div>

          <div className="my-5 border-t border-[var(--border-subtle)]" />

          {/* Recording list */}
          <div className="space-y-3">
            {recordingIds.map((id, index) => {
              const status = getRecordingStatus(id, job!, index)
              const meta = selectedRecordings.get(id)
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <div className="mt-0.5 shrink-0">
                    {status === 'done' && (
                      <Check className="h-4 w-4 text-[var(--success)]" />
                    )}
                    {status === 'pending' && (
                      <Clock className="h-4 w-4 text-[var(--text-disabled)]" />
                    )}
                    {status === 'failed' && (
                      <XCircle className="h-4 w-4 text-[var(--error)]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        'text-body truncate',
                        status === 'done' && 'text-[var(--text-primary)]',
                        status === 'pending' && 'text-[var(--text-disabled)]',
                        status === 'failed' && 'text-[var(--error)]'
                      )}
                    >
                      {meta?.title || `#${id.slice(-8)}`}
                    </p>
                    {meta && (
                      <p className="text-caption truncate text-[var(--text-tertiary)]">
                        {meta.date && formatDate(meta.date)}
                        {meta.recordedBy && ` · ${meta.recordedBy}`}
                      </p>
                    )}
                  </div>
                  <span
                    className={cn(
                      'text-caption shrink-0',
                      status === 'done' && 'text-[var(--success)]',
                      status === 'pending' && 'text-[var(--text-disabled)]',
                      status === 'failed' && 'text-[var(--error)]'
                    )}
                  >
                    {status === 'done' && 'Imported'}
                    {status === 'pending' && 'Pending'}
                    {status === 'failed' && 'Failed'}
                  </span>
                </motion.div>
              )
            })}
          </div>

          {job?.errors && job.errors.length > 0 && (
            <div className="mt-4 rounded-lg border border-[var(--error)]/10 bg-[var(--error)]/5 p-3">
              <p className="text-caption mb-1 font-medium text-[var(--error)]">
                {job.errors.length} recording{job.errors.length !== 1 ? 's' : ''}{' '}
                failed
              </p>
              {job.errors.map((err, i) => (
                <p key={i} className="text-caption text-[var(--error)]/80">
                  {typeof err === 'string' ? err : `${err.recordingId}: ${err.error}`}
                </p>
              ))}
            </div>
          )}

          <div className="my-5 border-t border-[var(--border-subtle)]" />

          <div className="text-center">
            {isComplete ? (
              <Link to="/meetings">
                <motion.span
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="inline-block rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
                >
                  View meeting library →
                </motion.span>
              </Link>
            ) : (
              <p className="text-caption text-[var(--text-disabled)]">
                Processing... this usually takes a few seconds.
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
