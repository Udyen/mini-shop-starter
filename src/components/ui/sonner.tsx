import type { CSSProperties } from 'react'
import { Toaster as Sonner } from 'sonner'

/** Short messages at the top, clear of the bottom navigation. */
export function Toaster() {
  return (
    <Sonner
      position="top-center"
      duration={2500}
      style={
        {
          '--normal-bg': 'var(--card)',
          '--normal-text': 'var(--card-foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius-md)',
        } as CSSProperties
      }
    />
  )
}
