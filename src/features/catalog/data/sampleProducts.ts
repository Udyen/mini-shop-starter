import type { Product } from '../types'

// Names, categories and prices come from docs/CONTEXT.md.
// TODO - Replace the stock counts and pictures. Descriptions and materials suit the demo photos.
// The shop shows these only until Supabase is set up. See supabase/schema.sql.
export const sampleProducts: Product[] = [
  {
    id: 'casual-fabric-tote',
    name: 'Casual fabric tote',
    description: 'A bright orange tote with a large flower print and a white scarf tied to the handle. Light and easy to carry on your shoulder for shopping, coffee or a day out.',
    price_paisa: 85000,
    stock: 10,
    image_path: '/images/products/casual-fabric-tote.svg',
    active: true,
    category: 'casual',
    material: 'Printed fabric',
  },
  {
    id: 'durable-school-backpack',
    name: 'Durable school backpack',
    description: 'A simple black backpack for school and college. It has a roomy main section for books, zip pockets at the front for small things and a pocket on each side.',
    price_paisa: 145000,
    stock: 3,
    image_path: '/images/products/durable-school-backpack.svg',
    active: true,
    category: 'school',
    material: 'Faux leather (PU)',
  },
  {
    id: 'work-laptop-bag',
    name: 'Work laptop bag',
    description: 'An orange messenger bag for work or college. The front flap covers your laptop and papers, and you can carry it by the top handle or the wide shoulder strap.',
    price_paisa: 185000,
    stock: 10,
    image_path: '/images/products/work-laptop-bag.svg',
    active: true,
    category: 'work',
    material: 'Woven fabric',
  },
]
