import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'
import { CartSheet } from '@/features/cart/components/CartSheet'
import { useCart } from '@/features/cart/data/useCart'
import { CatalogueStatus } from '@/features/catalog/components/CatalogueStatus'
import { useProducts } from '@/features/catalog/data/useProducts'
import { CatalogueScreen } from '@/features/catalog/screens/CatalogueScreen'
import { ProductDetailsScreen } from '@/features/catalog/screens/ProductDetailsScreen'
import { categories } from '@/features/catalog/types'
import { useHashPath } from '@/lib/useHashPath'

const navItem =
  'flex min-h-11 flex-1 items-center justify-center rounded-md px-2 font-medium whitespace-nowrap text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-muted lg:px-4'

export default function App() {
  const { status, products, retry } = useProducts()
  const cart = useCart(products)
  const [cartOpen, setCartOpen] = useState(false)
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

  function addToCart(id: string) {
    const name = products.find((item) => item.id === id)?.name
    if (cart.add(id)) toast(`${name} added to your cart`)
    else toast(`You already have every ${name} we have in stock`)
  }

  function openCart() {
    toast.dismiss() // A message would cover the cart's Close button.
    setCartOpen(true)
  }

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
            className="fixed inset-x-0 bottom-0 z-20 flex border-t bg-card p-2 shadow-lg lg:static lg:border-0 lg:p-0 lg:shadow-none"
          >
            <a href="#/" aria-current={isDetails ? undefined : 'page'} className={navItem}>
              Shop
            </a>
            <button type="button" className={navItem} onClick={openCart}>
              Cart ({cart.count})
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {status !== 'ready' ? (
          <CatalogueStatus status={status} onRetry={retry} />
        ) : isDetails ? (
          <ProductDetailsScreen product={product} backTo={lastCategory} onAdd={addToCart} />
        ) : (
          <CatalogueScreen products={products} category={category} onAdd={addToCart} />
        )}
      </main>
      <CartSheet cart={cart} open={cartOpen} onOpenChange={setCartOpen} />
      <Toaster />
    </div>
  )
}
