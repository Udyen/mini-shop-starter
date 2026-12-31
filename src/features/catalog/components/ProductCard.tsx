import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Product } from '../types'
import { PriceTag } from './PriceTag'
import { StockBadge } from './StockBadge'

type ProductCardProps = {
  product: Product
  onAdd?: (id: string) => void
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <Card className="relative h-full overflow-hidden focus-within:ring-2 focus-within:ring-ring hover:border-primary">
      <img
        src={product.image_path}
        alt={`Placeholder drawing of the ${product.name}`}
        width={400}
        height={300}
        className="aspect-4/3 w-full border-b object-cover"
      />
      <CardContent className="flex flex-1 flex-col gap-2">
        <h2 className="text-lg font-semibold">
          {/* The link covers the whole card, so a tap anywhere opens the bag. */}
          <a href={`#/bag/${product.id}`} className="outline-none after:absolute after:inset-0">
            {product.name}
          </a>
        </h2>
        <PriceTag paisa={product.price_paisa} />
        <StockBadge stock={product.stock} />
        {onAdd && (
          <Button
            className="relative z-10 mt-auto"
            aria-label={`Add to cart: ${product.name}`}
            disabled={product.stock <= 0}
            onClick={() => onAdd(product.id)}
          >
            Add to cart
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
