import { Button } from '@/components/ui/button'
import { CategoryFilters } from '../components/CategoryFilters'
import { ProductCard } from '../components/ProductCard'
import type { Category, Product } from '../types'

type CatalogueScreenProps = {
  products: Product[]
  category: Category | null
  onAdd?: (id: string) => void
}

export function CatalogueScreen({ products, category, onAdd }: CatalogueScreenProps) {
  const visible = products.filter(
    (product) => product.active && (category === null || product.category === category),
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold">Bags for school, work and every day</h1>
        <p className="text-muted-foreground">Made for students in the Kathmandu Valley.</p>
      </div>
      <CategoryFilters selected={category} />
      {visible.length > 0 ? (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {visible.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} onAdd={onAdd} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-4 rounded-lg border bg-card p-4">
          <p>
            {category ? `We have no ${category} bags yet. Take a look at our other bags.` : 'We have no bags to show yet. Please check back soon.'}
          </p>
          {category && (
            <Button asChild>
              <a href="#/">See all bags</a>
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
