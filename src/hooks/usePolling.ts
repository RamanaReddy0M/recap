import { useEffect, useRef } from 'react'

export function usePolling(
  callback: () => void | Promise<void>,
  intervalMs: number,
  enabled: boolean
) {
  const savedCallback = useRef(callback)
  const idRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  useEffect(() => {
    if (!enabled) {
      if (idRef.current) {
        clearInterval(idRef.current)
        idRef.current = null
      }
      return
    }

    const tick = () => {
      void savedCallback.current()
    }

    tick()
    idRef.current = setInterval(tick, intervalMs)
    return () => {
      if (idRef.current) {
        clearInterval(idRef.current)
        idRef.current = null
      }
    }
  }, [intervalMs, enabled])
}
