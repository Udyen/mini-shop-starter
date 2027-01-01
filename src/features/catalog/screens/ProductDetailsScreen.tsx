import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { PhotoZoom } from '../components/PhotoZoom'
import { PriceTag } from '../components/PriceTag'
import { StockBadge } from '../components/StockBadge'
import { SubBrandLabel } from '../components/SubBrandLabel'
import { subBrands } from '../data/subBrands'
import type { Category, Product } from '../types'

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
        <a href={backTo ? `#/category/${backTo}` : '#/category/all'}>Back to {backTo ? subBrands[backTo].name : 'all bags'}</a>
      </Button>
      {product ? (
        <article className="grid w-full gap-8 md:grid-cols-2 lg:gap-16">
          <PhotoZoom product={product} />
          <div className="flex flex-col gap-4 md:justify-center">
            <a
              href={`#/category/${product.category}`}
              className="inline-flex min-h-11 items-center self-start rounded-md font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SubBrandLabel category={product.category} />
            </a>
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
