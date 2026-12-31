import { useCallback, useEffect, useState } from 'react'

type Loaded<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T }

/** Runs a request and tracks its result. Wrap `load` in useCallback, or define it outside the component. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<Loaded<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setState({ status: 'ready', data }),
      () => current && setState({ status: 'error' }),
    )
    return () => {
      current = false
    }
  }, [load, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((count) => count + 1)
  }, [])

  return { state, retry }
}
