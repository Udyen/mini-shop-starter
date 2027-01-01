export const categories = ['school', 'work', 'party', 'casual'] as const

export type Category = (typeof categories)[number]

export const categoryLabels: Record<Category, string> = {
  school: 'School',
  work: 'Work',
  party: 'Party',
  casual: 'Casual',
}

/** Each category is sold under its own Jhola Ghar sub-brand. */
export const subBrands: Record<Category, string> = {
  school: 'Pathshala',
  work: 'Daftar',
  party: 'Utsav',
  casual: 'Ghumgham',
}

/** The full name, such as "Jhola Ghar Pathshala". */
export function subBrandName(category: Category) {
  return `Jhola Ghar ${subBrands[category]}`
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
