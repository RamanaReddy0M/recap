import { useState, useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { authenticate } from '@/api'
import { TopBar } from './TopBar'
import { TopBarRight } from './TopBarRight'
import { Sidebar } from './Sidebar'
import { useAuthStore } from '@/stores/authStore'
import { getStoredApiKey } from '@/lib/storedApiKey'

function parseJwtExpiry(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return typeof payload.exp === 'number' ? payload.exp * 1000 : null
  } catch {
    return null
  }
}

const REFRESH_THRESHOLD_MS = 180000 // 3 min – auto-refresh when token has less than this left

export function AppLayout() {
  const location = useLocation()
  const token = useAuthStore((s) => s.token)
  const connect = useAuthStore((s) => s.connect)
  const disconnect = useAuthStore((s) => s.disconnect)
  const [expiresIn, setExpiresIn] = useState<number | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const refreshAttemptedRef = useRef(false)

  useEffect(() => {
    if (!token) {
      setExpiresIn(null)
      refreshAttemptedRef.current = false
      return
    }
    const expiry = parseJwtExpiry(token)
    if (!expiry) {
      setExpiresIn(null)
      return
    }
    refreshAttemptedRef.current = false

    const check = () => {
      const remaining = expiry - Date.now()
      setExpiresIn(remaining)
      if (remaining <= 0) {
        disconnect()
        window.location.href = '/'
      }
    }

    check()
    const interval = setInterval(check, 10000)
    return () => clearInterval(interval)
  }, [token, disconnect])

  // Auto-refresh session when token is about to expire and we have a stored API key
  useEffect(() => {
    if (
      !token ||
      expiresIn === null ||
      expiresIn <= 0 ||
      expiresIn >= REFRESH_THRESHOLD_MS ||
      refreshing ||
      refreshAttemptedRef.current
    ) {
      return
    }
    const apiKey = getStoredApiKey()
    if (!apiKey) return

    refreshAttemptedRef.current = true
    setRefreshing(true)
    authenticate(apiKey)
      .then((res) => {
        connect(res.token, res.user)
      })
      .finally(() => {
        setRefreshing(false)
      })
  }, [token, expiresIn, refreshing, connect])

  const showWarning =
    expiresIn !== null &&
    expiresIn > 0 &&
    expiresIn < REFRESH_THRESHOLD_MS &&
    !refreshing

  const handleReconnect = () => {
    disconnect()
    window.location.href = '/'
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      {/* Top Bar */}
      <div className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-base)] px-6">
        <TopBar />
        <TopBarRight />
      </div>

      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <main className="pt-14 pl-64">
        <div className="mx-auto max-w-[1400px] px-6 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {showWarning && (
                <div className="mb-4 rounded-lg bg-[var(--warning)]/10 px-4 py-2 text-caption text-[var(--warning)]">
                  Session expires in {Math.ceil((expiresIn ?? 0) / 60000)} min.
                  <button
                    type="button"
                    onClick={handleReconnect}
                    className="ml-2 underline focus:outline-none focus:ring-2 focus:ring-[var(--warning)]"
                  >
                    Reconnect now
                  </button>
                </div>
              )}
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
