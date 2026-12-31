import { useEffect } from 'react'

export function usePolling(active: boolean, start: () => void, stop: () => void) {
  useEffect(() => {
    if (!active) return
    start()
    return stop
  }, [active])
}
