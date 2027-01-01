import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product } from '../types'
import { sampleProducts } from './sampleProducts'
import { readSavedCatalogue, saveCatalogue } from './savedCatalogue'

type State = {
  status: 'loading' | 'error' | 'ready'
  products: Product[]
  /** Set while showing the saved catalogue instead of live prices. */
  offlineSince: number | null
}

async function loadProducts(): Promise<Product[]> {
  // Show the local samples until Supabase is set up.
  if (!supabase) return sampleProducts
  if (!navigator.onLine) throw new Error('Offline')
  const { data, error } = await supabase
    .from('products')
    .select('id, name, description, price_paisa, stock, image_path, active, category, material')
    .eq('active', true)
    .order('price_paisa')
    .retry(false) // Show the Try again button straight away instead of retrying in silence.
  if (error) throw error
  saveCatalogue(data)
  return data
}

export function useProducts() {
  const [state, setState] = useState<State>({ status: 'loading', products: [], offlineSince: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    loadProducts().then(
      (products) => current && setState({ status: 'ready', products, offlineSince: null }),
      () => {
        if (!current) return
        const saved = readSavedCatalogue()
        setState(
          saved
            ? { status: 'ready', products: saved.products, offlineSince: saved.savedAt }
            : { status: 'error', products: [], offlineSince: null },
        )
      },
    )
    return () => {
      current = false
    }
  }, [attempt])

  // Switch to saved prices when the connection drops, and refresh when it returns.
  useEffect(() => {
    const reload = () => setAttempt((count) => count + 1)
    window.addEventListener('online', reload)
    window.addEventListener('offline', reload)
    return () => {
      window.removeEventListener('online', reload)
      window.removeEventListener('offline', reload)
    }
  }, [])

  function retry() {
    setState({ status: 'loading', products: [], offlineSince: null })
    setAttempt((count) => count + 1)
  }

  /** Loads again without hiding the bags already on screen. */
  function refresh() {
    setAttempt((count) => count + 1)
  }

  return { ...state, retry, refresh }
}
