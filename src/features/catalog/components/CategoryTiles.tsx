import { cn } from '@/lib/utils'
import { isSampleDrawing, productPhotoUrl } from '../data/productPhoto'
import { categories, type Category, type Product } from '../types'

const looks: Record<Category, { title: string; text: string; fill: string }> = {
  school: { title: 'School days', text: 'Shop school bags', fill: 'bg-tile-amber' },
  work: { title: 'Work days', text: 'Shop work bags', fill: 'bg-tile-teal' },
  party: { title: 'Nights out', text: 'Shop party bags', fill: 'bg-tile-amber' },
  casual: { title: 'Every day', text: 'Shop casual bags', fill: 'bg-tile-teal' },
}

/** One tall tile for each category that has a bag. */
export function CategoryTiles({ products }: { products: Product[] }) {
  const tiles = categories.flatMap((category) => {
    const inCategory = products.filter((product) => product.category === category)
    const product = inCategory.find((item) => item.image_path && !isSampleDrawing(item.image_path)) ?? inCategory[0]
    return product ? [{ category, product }] : []
  })

  return (
    <ul className="grid gap-4 md:auto-cols-fr md:grid-flow-col">
      {tiles.map(({ category, product }) => {
        const { title, text, fill } = looks[category]
        const url = productPhotoUrl(product.image_path)
        const drawing = isSampleDrawing(product.image_path)
        return (
          <li key={category}>
            <a
              href={`#/category/${category}`}
              className={cn(
                'group relative isolate flex h-72 flex-col justify-end overflow-hidden rounded-md p-6 text-hero-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-112',
                fill,
              )}
            >
              {url && (
                <img
                  src={url}
                  alt=""
                  crossOrigin="anonymous"
                  loading="lazy"
                  className={cn(
                    'absolute inset-0 -z-10 size-full transition-transform duration-300 motion-safe:group-hover:scale-105',
                    drawing ? 'object-contain pb-16 mix-blend-multiply' : 'object-cover',
                  )}
                />
              )}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-linear-to-t from-ink to-transparent" />
              <span className="font-display text-3xl leading-none uppercase">{title}</span>
              <span className="mt-2 font-medium underline-offset-4 group-hover:underline">{text}</span>
            </a>
          </li>
        )
      })}
    </ul>
  )
}
