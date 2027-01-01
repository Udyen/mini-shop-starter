import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { PriceTag } from '../components/PriceTag'
import { ProductPhoto } from '../components/ProductPhoto'
import { StockBadge } from '../components/StockBadge'
import { subBrandName, type Category, type Product } from '../types'

type ProductDetailsScreenProps = {
  product: Product | undefined
  backTo: Category | null
  onAdd?: (id: string) => void
  /** Shown below the bag, such as its reviews. */
  children?: ReactNode
}

export function ProductDetailsScreen({ product, backTo, onAdd, children }: ProductDetailsScreenProps) {
  const heading = useRef<HTMLHeadingElement>(null)

  // Start at the top and tell screen readers that the page changed.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [product?.id])

  return (
    <div className="flex flex-col items-start gap-6">
      <Button asChild variant="outline">
        <a href={backTo ? `#/category/${backTo}` : '#/category/all'}>Back to {backTo ?? 'all'} bags</a>
      </Button>
      {product ? (
        <article className="grid w-full gap-8 md:grid-cols-2 lg:gap-16">
          <ProductPhoto product={product} className="aspect-square rounded-md bg-muted" />
          <div className="flex flex-col gap-4 md:justify-center">
            <p className="font-semibold text-muted-foreground">{subBrandName(product.category)}</p>
            <h1 ref={heading} tabIndex={-1} className="text-4xl font-bold outline-none">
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
      {product && children}
    </div>
  )
}
