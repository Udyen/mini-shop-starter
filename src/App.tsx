import { useEffect, useState } from 'react'
import { CatalogueStatus } from '@/features/catalog/components/CatalogueStatus'
import { useProducts } from '@/features/catalog/data/useProducts'
import { CatalogueScreen } from '@/features/catalog/screens/CatalogueScreen'
import { ProductDetailsScreen } from '@/features/catalog/screens/ProductDetailsScreen'
import { categories } from '@/features/catalog/types'
import { useHashPath } from '@/lib/useHashPath'

export default function App() {
  const { status, products, retry } = useProducts()
  const [, page, value] = useHashPath().split('/')
  const isDetails = page === 'bag'
  const product = isDetails ? products.find((item) => item.active && item.id === value) : undefined
  const category = page === 'category' ? (categories.find((item) => item === value) ?? null) : null

  // Remember the chosen filter so the details page can lead back to it.
  const [lastCategory, setLastCategory] = useState(category)
  if (!isDetails && category !== lastCategory) setLastCategory(category)

  useEffect(() => {
    document.title = product ? `${product.name} | Jhola Ghar` : 'Jhola Ghar'
  }, [product])

  return (
    <div className="flex min-h-dvh flex-col pb-20 lg:pb-0">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
          <a
            href="#/"
            className="inline-flex min-h-11 items-center rounded-md font-serif text-2xl font-semibold text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Jhola Ghar
          </a>
          {/* One set of links: a bottom bar on phones and tablets, part of the header on desktop. */}
          <nav
            aria-label="Main"
            className="fixed inset-x-0 bottom-0 z-20 border-t bg-card p-2 shadow-lg lg:static lg:border-0 lg:p-0 lg:shadow-none"
          >
            <a
              href="#/"
              aria-current={isDetails ? undefined : 'page'}
              className="flex min-h-11 items-center justify-center rounded-md px-4 font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Shop
            </a>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {status !== 'ready' ? (
          <CatalogueStatus status={status} onRetry={retry} />
        ) : isDetails ? (
          <ProductDetailsScreen product={product} backTo={lastCategory} />
        ) : (
          <CatalogueScreen products={products} category={category} />
        )}
      </main>
    </div>
  )
}
