const STORAGE_KEY = 'recap_fathom_api_key'
const TTL_MS = 60 * 60 * 1000 // 1 hour

interface Stored {
  apiKey: string
  expiresAt: number
}

export function getStoredApiKey(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Stored
    if (typeof parsed.apiKey !== 'string' || typeof parsed.expiresAt !== 'number') {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    if (Date.now() >= parsed.expiresAt) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return parsed.apiKey
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function setStoredApiKey(apiKey: string): void {
  try {
    const value: Stored = {
      apiKey,
      expiresAt: Date.now() + TTL_MS,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // ignore quota / private mode
  }
}

export function clearStoredApiKey(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore
  }
}
