export const categories = ['school', 'work', 'party', 'casual'] as const

export type Category = (typeof categories)[number]

export const categoryLabels: Record<Category, string> = {
  school: 'School',
  work: 'Work',
  party: 'Party',
  casual: 'Casual',
}

/** Field names match the products table in docs/ARCHITECTURE.md. */
export type Product = {
  id: string
  name: string
  description: string
  price_paisa: number
  stock: number
  image_path: string
  active: boolean
  category: Category
  material: string
}
