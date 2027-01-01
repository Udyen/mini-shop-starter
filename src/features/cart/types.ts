import type { Product } from '@/features/catalog/types'

export type CartLine = { product: Product; quantity: number }

export function cartTotalPaisa(lines: CartLine[]) {
  return lines.reduce((total, { product, quantity }) => total + product.price_paisa * quantity, 0)
}
