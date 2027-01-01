import { Button } from '@/components/ui/button'
import { BackpackPattern } from '../components/BackpackPattern'
import { CategoryFilters } from '../components/CategoryFilters'
import { CategoryTiles } from '../components/CategoryTiles'
import { HomeHero } from '../components/HomeHero'
import { ProductCard } from '../components/ProductCard'
import { ShopPromises } from '../components/ShopPromises'
import { SubBrandHero } from '../components/SubBrandHero'
import { isSampleDrawing } from '../data/productPhoto'
import { subBrandName, subBrands } from '../data/subBrands'
import { categoryLabels, type Category, type Product } from '../types'

type CatalogueScreenProps = {
  products: Product[]
  category: Category | null
  /** The home page adds the banner, category tiles and promises around the bags. */
  home: boolean
  onAdd?: (id: string) => void
}

const container = 'mx-auto w-full max-w-7xl px-4 md:px-8'

export function CatalogueScreen({ products, category, home, onAdd }: CatalogueScreenProps) {
  const active = products.filter((product) => product.active)
  const visible = active.filter((product) => category === null || product.category === category)
  const Title = home || category ? 'h2' : 'h1'
  const withPhoto = (product: Product) => product.image_path !== '' && !isSampleDrawing(product.image_path)

  const bags = (
    <section aria-labelledby="bags-title" className={`${container} flex flex-col gap-6 py-12 md:py-16`}>
      <Title id="bags-title" className="self-start bg-background text-3xl font-bold">
        {category ? `${categoryLabels[category]} bags` : home ? 'Our bags' : 'All bags'}
      </Title>
      <CategoryFilters selected={category} products={active} />
      {visible.length > 0 ? (
        <ul className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} onAdd={onAdd} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-4">
          <p>
            {category ? `${subBrandName(category)} is coming soon. We have no ${subBrands[category].bags} yet.` : 'We have no bags to show yet. Please check back soon.'}
          </p>
          {category && (
            <Button asChild>
              <a href="#/category/all">See all bags</a>
            </Button>
          )}
        </div>
      )}
    </section>
  )

  if (category) {
    return (
      <>
        <SubBrandHero category={category} product={visible.find(withPhoto)} />
        {bags}
        <section aria-labelledby="more-title" className="bg-warm">
          <div className={`${container} flex flex-col gap-6 py-12 md:py-16`}>
            <h2 id="more-title" className="text-3xl font-bold">
              More from Jhola Ghar
            </h2>
            <CategoryTiles products={active} except={category} />
          </div>
        </section>
      </>
    )
  }

  if (!home) return bags

  return (
    <>
      <HomeHero product={active.find(withPhoto)} />
      <div className="relative">
        {/* Sits above the section colours and below the content. Headings and bags have a plain backing so they stay readable. */}
        <BackpackPattern />
        {active.length > 0 && (
          <section aria-labelledby="tiles-title" className="bg-warm">
            <div className={`${container} relative flex flex-col gap-6 py-12 md:py-16`}>
              <h2 id="tiles-title" className="self-start bg-warm text-3xl font-bold">
                Where are you taking it?
              </h2>
              <CategoryTiles products={active} />
            </div>
          </section>
        )}
        <div className="relative">{bags}</div>
        <section aria-label="Why shop with us" className="bg-warm">
          <div className={`${container} relative py-12`}>
            <ShopPromises />
          </div>
        </section>
      </div>
    </>
  )
}
