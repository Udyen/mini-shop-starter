import { Button } from '@/components/ui/button'
import { productPhotoUrl } from '../data/productPhoto'
import type { Product } from '../types'

/** Uses the photo of one real bag, so the banner changes when the owner uploads a new one. */
export function HomeHero({ product }: { product: Product | undefined }) {
  const photo = product && productPhotoUrl(product.image_path)

  return (
    <section aria-labelledby="hero-title" className="bg-hero text-hero-foreground">
      <div className="grid md:min-h-144 md:grid-cols-2">
        <div className="flex flex-col items-start justify-center gap-6 px-4 py-16 md:px-8 lg:pr-16 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <h1 id="hero-title" className="font-display text-5xl leading-none uppercase lg:text-7xl">
            One bag.
            <br />
            Every class.
          </h1>
          <p className="max-w-md text-lg">Bags for school, work and every day, delivered across the Kathmandu Valley.</p>
          <Button asChild className="min-h-12 px-8 font-semibold">
            <a href="#/category/all">Shop bags</a>
          </Button>
        </div>
        {photo && (
          <a
            href={`#/bag/${product.id}`}
            className="relative block min-h-80 outline-none focus-visible:ring-4 focus-visible:ring-accent focus-visible:ring-inset"
          >
            <img
              src={photo}
              alt={`See the ${product.name}`}
              crossOrigin="anonymous"
              className="absolute inset-0 size-full object-cover"
            />
          </a>
        )}
      </div>
    </section>
  )
}
