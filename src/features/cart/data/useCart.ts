import { useEffect, useMemo, useState } from 'react'
import type { Product } from '@/features/catalog/types'
import type { CartLine } from '../types'

const storageKey = 'jhola-cart'

type Quantities = Record<string, number>

// Only product IDs and quantities are kept, and only for this browser tab.
// This lets the cart survive the trip to Khalti and back.
function readSaved(): Quantities {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? '{}')
    if (typeof saved !== 'object' || saved === null) return {}
    return Object.fromEntries(
      Object.entries(saved).filter(([, quantity]) => Number.isInteger(quantity) && quantity > 0),
    )
  } catch {
    return {}
  }
}

export function useCart(products: Product[]) {
  const [quantities, setQuantities] = useState(readSaved)

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(quantities))
    } catch {
      // Storage can be blocked. The cart still works until the page reloads.
    }
  }, [quantities])

  // Pair IDs with current prices, and never show more than the stock.
  const lines = useMemo<CartLine[]>(
    () =>
      products.flatMap((product) => {
        const quantity = Math.min(quantities[product.id] ?? 0, product.stock)
        return product.active && quantity > 0 ? [{ product, quantity }] : []
      }),
    [products, quantities],
  )

  const quantityOf = (id: string) => lines.find((line) => line.product.id === id)?.quantity ?? 0

  function setQuantity(id: string, quantity: number) {
    const stock = products.find((product) => product.id === id)?.stock ?? 0
    setQuantities((current) => ({ ...current, [id]: Math.max(1, Math.min(quantity, stock)) }))
  }

  /** Adds one. Returns false when every bag in stock is already in the cart. */
  function add(id: string) {
    const product = products.find((item) => item.id === id && item.active)
    if (!product || quantityOf(id) >= product.stock) return false
    setQuantities((current) => ({
      ...current,
      [id]: Math.min(Math.min(current[id] ?? 0, product.stock) + 1, product.stock),
    }))
    return true
  }

  function remove(id: string) {
    setQuantities(({ [id]: _removed, ...rest }) => rest)
  }

  return {
    lines,
    count: lines.reduce((total, line) => total + line.quantity, 0),
    add,
    setQuantity,
    remove,
    clear: () => setQuantities({}),
  }
}

export type Cart = ReturnType<typeof useCart>
