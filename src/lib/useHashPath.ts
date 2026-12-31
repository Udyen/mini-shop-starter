import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Returns the part of the address after #, such as "/bag/work-laptop-bag". */
export function useHashPath() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1) || '/')
}
