import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product } from '../types'
import { sampleProducts } from './sampleProducts'

type State = { status: 'loading' | 'error' | 'ready'; products: Product[] }

async function loadProducts(): Promise<Product[]> {
  // Show the local samples until Supabase is set up.
  if (!supabase) return sampleProducts
  const { data, error } = await supabase
    .from('products')
    .select('id, name, description, price_paisa, stock, image_path, active, category, material')
    .eq('active', true)
    .order('price_paisa')
    .retry(false) // Show the Try again button straight away instead of retrying in silence.
  if (error) throw error
  return data
}

export function useProducts() {
  const [state, setState] = useState<State>({ status: 'loading', products: [] })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    loadProducts().then(
      (products) => current && setState({ status: 'ready', products }),
      () => current && setState({ status: 'error', products: [] }),
    )
    return () => {
      current = false
    }
  }, [attempt])

  function retry() {
    setState({ status: 'loading', products: [] })
    setAttempt((count) => count + 1)
  }

  /** Loads again without hiding the bags already on screen. */
  function refresh() {
    setAttempt((count) => count + 1)
  }

  return { ...state, retry, refresh }
}
