import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { PriceTag } from '../components/PriceTag'
import { StockBadge } from '../components/StockBadge'
import type { Category, Product } from '../types'

type ProductDetailsScreenProps = {
  product: Product | undefined
  backTo: Category | null
  onAdd?: (id: string) => void
}

export function ProductDetailsScreen({ product, backTo, onAdd }: ProductDetailsScreenProps) {
  const heading = useRef<HTMLHeadingElement>(null)

  // Start at the top and tell screen readers that the page changed.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [product?.id])

  return (
    <div className="flex flex-col items-start gap-6">
      <Button asChild variant="outline">
        <a href={backTo ? `#/category/${backTo}` : '#/'}>Back to {backTo ?? 'all'} bags</a>
      </Button>
      {product ? (
        <article className="grid w-full gap-6 md:grid-cols-2">
          <img
            src={product.image_path}
            alt={`Placeholder drawing of the ${product.name}`}
            width={400}
            height={300}
            className="aspect-4/3 w-full rounded-lg border object-cover"
          />
          <div className="flex flex-col gap-4">
            <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
              {product.name}
            </h1>
            <PriceTag paisa={product.price_paisa} />
            <StockBadge stock={product.stock} />
            {onAdd && (
              <Button disabled={product.stock <= 0} onClick={() => onAdd(product.id)}>
                Add to cart
              </Button>
            )}
            <p>{product.description}</p>
            <dl>
              <dt className="font-semibold">Material</dt>
              <dd className="text-muted-foreground">{product.material}</dd>
            </dl>
          </div>
        </article>
      ) : (
        <h1 ref={heading} tabIndex={-1} className="text-2xl font-semibold outline-none">
          We could not find that bag
        </h1>
      )}
    </div>
  )
}
