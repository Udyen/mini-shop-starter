import { cn } from '@/lib/utils'
import { isSampleDrawing, productPhotoUrl } from '../data/productPhoto'
import { subBrands } from '../data/subBrands'
import type { Category, Product } from '../types'

/** The banner at the top of a sub-brand's own page. */
export function SubBrandHero({ category, product }: { category: Category; product: Product | undefined }) {
  const { name, nepali, meaning, tagline, story, fill } = subBrands[category]
  const photo = product && !isSampleDrawing(product.image_path) ? productPhotoUrl(product.image_path) : null

  return (
    <section aria-labelledby="sub-brand-title" className={cn('text-hero-foreground', fill)}>
      <div className={cn('grid', photo && 'md:min-h-112 md:grid-cols-2')}>
        <div className="flex flex-col items-start justify-center gap-4 px-4 py-12 md:px-8 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <p className="text-lg font-semibold">
            <span lang="ne">{nepali}</span>, meaning “{meaning.toLowerCase()}”
          </p>
          <h1 id="sub-brand-title">
            <span className="block text-xl font-semibold">Jhola Ghar</span>
            <span className="block font-display text-4xl leading-none uppercase lg:text-6xl">{name}</span>
          </h1>
          <p className="text-2xl font-semibold">{tagline}</p>
          <p className="max-w-md text-lg">{story}</p>
        </div>
        {photo && (
          <div className="relative min-h-72">
            <img src={photo} alt="" crossOrigin="anonymous" className="absolute inset-0 size-full object-cover" />
          </div>
        )}
      </div>
    </section>
  )
}
