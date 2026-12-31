import type { Product } from '../types'

// Names, categories and prices come from docs/CONTEXT.md.
// TODO - Replace the sample descriptions, materials, stock counts and pictures.
// The shop shows these only until Supabase is set up. See supabase/schema.sql.
export const sampleProducts: Product[] = [
  {
    id: 'casual-fabric-tote',
    name: 'Casual fabric tote',
    description: 'Sample description: a light bag for everyday trips.',
    price_paisa: 80000,
    stock: 10,
    image_path: '/images/products/casual-fabric-tote.svg',
    active: true,
    category: 'casual',
    material: 'Sample: fabric',
  },
  {
    id: 'durable-school-backpack',
    name: 'Durable school backpack',
    description: 'Sample description: a strong backpack for books and class supplies.',
    price_paisa: 150000,
    stock: 3,
    image_path: '/images/products/durable-school-backpack.svg',
    active: true,
    category: 'school',
    material: 'Sample: durable fabric',
  },
  {
    id: 'work-laptop-bag',
    name: 'Work laptop bag',
    description: 'Sample description: a bag for carrying a laptop and papers to work.',
    price_paisa: 200000,
    stock: 10,
    image_path: '/images/products/work-laptop-bag.svg',
    active: true,
    category: 'work',
    material: 'Sample: durable fabric',
  },
]
