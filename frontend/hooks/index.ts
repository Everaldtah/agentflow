import { useState, useEffect, useCallback } from 'react'
import { LogEntry } from '@/types'
import { api } from '@/lib/api'

export function useLogStream(enabled = true) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return

    const ws = api.createLogStream((log) => {
      setLogs((prev) => [...prev.slice(-499), log]) // Keep last 500 logs
    })

    if (ws) {
      ws.onopen = () => {
        setIsConnected(true)
        setError(null)
      }
      ws.onclose = () => setIsConnected(false)
      ws.onerror = () => {
        setError('WebSocket connection failed')
        setIsConnected(false)
      }

      return () => ws.close()
    } else {
      setError('Failed to create WebSocket')
    }
  }, [enabled])

  const clearLogs = useCallback(() => setLogs([]), [])

  return { logs, isConnected, error, clearLogs }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [storedValue, setStoredValue] = useState<T>(initialValue)

  useEffect(() => {
    try {
      const item = window.localStorage.getItem(key)
      if (item) {
        setStoredValue(JSON.parse(item))
      }
    } catch (error) {
      console.error(error)
    }
  }, [key])

  const setValue = (value: T | ((val: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value
      setStoredValue(valueToStore)
      window.localStorage.setItem(key, JSON.stringify(valueToStore))
    } catch (error) {
      console.error(error)
    }
  }

  return [storedValue, setValue] as const
}

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const media = window.matchMedia(query)
    if (media.matches !== matches) {
      setMatches(media.matches)
    }
    const listener = () => setMatches(media.matches)
    media.addEventListener('change', listener)
    return () => media.removeEventListener('change', listener)
  }, [matches, query])

  return matches
}

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
