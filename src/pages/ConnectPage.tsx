import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { authenticate } from '@/api'
import { useAuthStore } from '@/stores/authStore'
import { setStoredApiKey } from '@/lib/storedApiKey'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const FATHOM_HELP_URL = 'https://fathom.video/customize#api-access-header'

export function ConnectPage() {
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const connect = useAuthStore((s) => s.connect)

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 200)
    return () => clearTimeout(t)
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!apiKey.trim()) {
      setError('Please enter your API key')
      return
    }
    setLoading(true)
    try {
      const key = apiKey.trim()
      const res = await authenticate(key)
      connect(res.token, res.user)
      setStoredApiKey(key)
      setSuccess(true)
      setTimeout(() => navigate('/recordings', { replace: true }), 300)
    } catch {
      setError('Invalid or expired API key. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-base)] px-4">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: success ? 0 : 1,
          scale: success ? 0.98 : 1,
          y: success ? -8 : 0,
        }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="w-full max-w-[420px] rounded-2xl bg-[var(--bg-surface)] p-10 border border-transparent [.light_&]:border [.light_&]:border-[var(--border-subtle)]"
      >
        <div className="mb-8 flex justify-center">
          <img
            src="/logo.svg"
            alt="One2N Recap"
            className="h-12 w-auto"
          />
        </div>
        <h2 className="text-heading mb-2 text-center text-[var(--text-primary)]">
          Connect your Fathom account
        </h2>
        <p className="text-body mx-auto mb-8 max-w-[300px] text-center text-[var(--text-tertiary)]">
        Your API key is used only for this session and is never stored.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Input
              ref={inputRef}
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Fathom API key"
              disabled={loading}
              className="pr-10"
              autoComplete="off"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm text-[var(--error)]"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <Button
            type="submit"
            variant="primary"
            className="h-11 w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Connecting…
              </>
            ) : (
              'Connect →'
            )}
          </Button>
        </form>

        <a
          href={FATHOM_HELP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-caption mt-6 block text-center text-[var(--accent)] hover:underline"
        >
          Where do I find my API key? ↗
        </a>
      </motion.div>
    </div>
  )
}
