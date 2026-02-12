import { create } from 'zustand'
import type { FathomRecording } from '@/types/fathom'

export interface RecordingMeta {
  title: string
  recordedBy: string
  date: string
}

interface ImportStore {
  /** Map of fathomRecordingId (string) -> meta for display on import progress page */
  selectedRecordings: Map<string, RecordingMeta>
  setSelectedRecordings: (recordings: FathomRecording[]) => void
  clearSelectedRecordings: () => void
}

export const useImportStore = create<ImportStore>((set) => ({
  selectedRecordings: new Map(),
  setSelectedRecordings: (recordings) => {
    const map = new Map<string, RecordingMeta>()
    recordings.forEach((r) => {
      map.set(String(r.recordingId), {
        title: r.title,
        recordedBy: r.recordedByName,
        date: r.recordingStart,
      })
    })
    set({ selectedRecordings: map })
  },
  clearSelectedRecordings: () => set({ selectedRecordings: new Map() }),
}))
