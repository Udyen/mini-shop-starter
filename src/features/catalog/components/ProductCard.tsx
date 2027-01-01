import { Button } from '@/components/ui/button'
import { isSampleDrawing } from '../data/productPhoto'
import type { Product } from '../types'
import { PriceTag } from './PriceTag'
import { ProductPhoto } from './ProductPhoto'
import { StockBadge } from './StockBadge'
import { SubBrandLabel } from './SubBrandLabel'

type ProductCardProps = {
  product: Product
  onAdd?: (id: string) => void
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <article className="group relative flex h-full flex-col gap-4 rounded-md bg-background outline-offset-4 focus-within:outline-2 focus-within:outline-ring">
      <div className="relative overflow-hidden rounded-md bg-muted">
        <ProductPhoto
          product={product}
          className={
            isSampleDrawing(product.image_path)
              ? 'aspect-square object-contain p-8'
              : 'aspect-square transition-transform duration-300 motion-safe:group-hover:scale-105'
          }
        />
        <div className="absolute top-4 left-4">
          <StockBadge stock={product.stock} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-1">
        <p className="text-sm font-semibold">
          <SubBrandLabel category={product.category} />
        </p>
        <h3 className="text-lg font-semibold">
          {/* The link covers the whole card, so a click anywhere opens the bag. */}
          <a href={`#/bag/${product.id}`} className="outline-none after:absolute after:inset-0">
            {product.name}
          </a>
        </h3>
        <PriceTag paisa={product.price_paisa} />
      </div>
      {onAdd && (
        <Button
          className="relative z-10"
          aria-label={`Add to cart: ${product.name}`}
          disabled={product.stock <= 0}
          onClick={() => onAdd(product.id)}
        >
          Add to cart
        </Button>
      )}
    </article>
  )
}
