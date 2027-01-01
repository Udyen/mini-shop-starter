import { cn } from '@/lib/utils'
import { isSampleDrawing, productPhotoUrl } from '../data/productPhoto'
import { subBrands } from '../data/subBrands'
import { categories, type Category, type Product } from '../types'

type CategoryTilesProps = {
  products: Product[]
  /** Leaves out the sub-brand already on screen. */
  except?: Category
}

/** One tall photo tile for each sub-brand that has a bag. */
export function CategoryTiles({ products, except }: CategoryTilesProps) {
  const tiles = categories.flatMap((category) => {
    const inCategory = products.filter((product) => product.category === category)
    const product = inCategory.find((item) => item.image_path && !isSampleDrawing(item.image_path)) ?? inCategory[0]
    return product && category !== except ? [{ category, product }] : []
  })

  return (
    <ul className="grid gap-4 md:auto-cols-fr md:grid-flow-col">
      {tiles.map(({ category, product }) => {
        const { name, bags } = subBrands[category]
        const url = productPhotoUrl(product.image_path)
        return (
          <li key={category}>
            <a
              href={`#/category/${category}`}
              className="group relative isolate flex h-72 flex-col justify-end overflow-hidden rounded-md bg-muted p-6 text-hero-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-112"
            >
              {url && (
                <img
                  src={url}
                  alt=""
                  crossOrigin="anonymous"
                  loading="lazy"
                  className={cn(
                    'absolute inset-0 -z-10 size-full transition-transform duration-300 motion-safe:group-hover:scale-105',
                    isSampleDrawing(product.image_path) ? 'object-contain pb-16' : 'object-cover',
                  )}
                />
              )}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-ink to-transparent" />
              <span className="font-semibold">Jhola Ghar</span>
              <span className="font-display text-3xl leading-none uppercase">{name}</span>
              <span className="mt-2 font-medium underline-offset-4 group-hover:underline">Shop {bags}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
