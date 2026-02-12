import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'

interface SelectionBarProps {
  count: number
  onDeselectAll: () => void
  onImport: () => void
  importing?: boolean
}

export function SelectionBar({
  count,
  onDeselectAll,
  onImport,
  importing = false,
}: SelectionBarProps) {
  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'tween', duration: 0.2 }}
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/90 backdrop-blur-xl"
        >
          <div className="mx-auto flex max-w-[1200px] items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <span className="text-body text-[var(--text-secondary)]">
                <motion.span
                  key={count}
                  initial={{ y: -10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className="inline-block"
                >
                  {count}
                </motion.span>
                {' '}
                recording{count !== 1 ? 's' : ''} selected
              </span>
              <button
                type="button"
                onClick={onDeselectAll}
                disabled={importing}
                className="text-caption text-[var(--text-tertiary)] underline hover:text-[var(--text-primary)] disabled:opacity-50"
              >
                Deselect all
              </button>
            </div>
            <Button
              variant="primary"
              onClick={onImport}
              disabled={importing}
            >
              {importing
                ? 'Importing…'
                : `Import ${count} recording${count !== 1 ? 's' : ''} →`}
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
