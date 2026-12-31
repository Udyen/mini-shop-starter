import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { LoadMessage } from '@/components/ui/load-message'
import { Toaster } from '@/components/ui/sonner'
import { AdminScreen } from '@/features/admin/screens/AdminScreen'
import { useAuth } from '@/features/auth/data/useAuth'
import { AccountScreen } from '@/features/auth/screens/AccountScreen'
import { SignInScreen } from '@/features/auth/screens/SignInScreen'
import { CartSheet } from '@/features/cart/components/CartSheet'
import { useCart } from '@/features/cart/data/useCart'
import { OfflineNotice } from '@/features/catalog/components/OfflineNotice'
import { useProducts } from '@/features/catalog/data/useProducts'
import { CatalogueScreen } from '@/features/catalog/screens/CatalogueScreen'
import { ProductDetailsScreen } from '@/features/catalog/screens/ProductDetailsScreen'
import { categories } from '@/features/catalog/types'
import { CheckoutScreen } from '@/features/checkout/screens/CheckoutScreen'
import { PaymentReturnScreen } from '@/features/checkout/screens/PaymentReturnScreen'
import { OrdersScreen } from '@/features/orders/screens/OrdersScreen'
import { ReceiptScreen } from '@/features/orders/screens/ReceiptScreen'
import { Reviews } from '@/features/reviews/components/Reviews'
import { useHashPath } from '@/lib/useHashPath'

const navItem =
  'flex min-h-11 flex-1 items-center justify-center rounded-md px-1 font-medium whitespace-nowrap text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-muted lg:px-4'

export default function App() {
  const { status, products, offlineSince, retry, refresh } = useProducts()
  const auth = useAuth()
  const cart = useCart(products)
  const [cartOpen, setCartOpen] = useState(false)

  const path = useHashPath()
  const [, page = '', value] = path.split('/')
  const isDetails = page === 'bag'
  const product = isDetails ? products.find((item) => item.active && item.id === value) : undefined
  const category = page === 'category' ? (categories.find((item) => item === value) ?? null) : null
  // Supabase sends an expired email link back to "#error=...".
  const linkExpired = path.startsWith('error=')
  const isAccount = page === 'account' || linkExpired
  const isAdmin = page === 'admin'
  const isOrders = page === 'orders' || page === 'payment'
  const isCheckout = page === 'checkout'
  const isShop = !isDetails && !isAccount && !isAdmin && !isOrders && !isCheckout

  // Remember the chosen filter so the details page can lead back to it.
  const [lastCategory, setLastCategory] = useState(category)
  if (isShop && category !== lastCategory) setLastCategory(category)

  useEffect(() => {
    document.title = product ? `${product.name} | Jhola Ghar` : 'Jhola Ghar'
  }, [product])

  // Other pages start at the top. The catalogue keeps its place when going back.
  useEffect(() => {
    if (!isShop) window.scrollTo(0, 0)
  }, [isShop, path])

  function addToCart(id: string) {
    const name = products.find((item) => item.id === id)?.name
    if (cart.add(id)) toast(`${name} added to your cart`)
    else toast(`You already have every ${name} we have in stock`)
  }

  function openCart() {
    toast.dismiss() // A message would cover the cart's Close button.
    setCartOpen(true)
  }

  function checkOut() {
    setCartOpen(false)
    window.location.hash = '#/checkout'
  }

  function finishOrder() {
    cart.clear()
    refresh() // The stock went down.
  }

  function renderPage(): ReactNode {
    if (isAccount) {
      if (!auth.ready) return <p role="status">Loading...</p>
      if (!auth.user) return <SignInScreen linkExpired={linkExpired} />
      return <AccountScreen user={auth.user} onSignedOut={cart.clear} />
    }
    if (isAdmin) {
      if (!auth.ready || (auth.user && !auth.role)) return <p role="status">Loading...</p>
      if (!auth.user) return <SignInScreen message="Sign in with the shop owner's account." />
      if (auth.role !== 'admin') return <p role="alert">Only the shop owner can open this page.</p>
      return <AdminScreen selected={value} onChanged={refresh} />
    }
    if (isOrders || isCheckout) {
      if (!auth.ready) return <p role="status">Loading...</p>
      if (!auth.user) {
        return (
          <SignInScreen
            message={isCheckout ? 'Sign in to pay for your bags. Your cart is saved.' : 'Sign in to see your orders.'}
          />
        )
      }
      // The keys start each page fresh for a different order or a different person.
      if (page === 'payment') {
        return <PaymentReturnScreen key={auth.user.id + value} orderId={value ?? ''} onPaid={finishOrder} />
      }
      if (isOrders && value) return <ReceiptScreen key={auth.user.id + value} orderId={value} />
      if (isOrders) return <OrdersScreen key={auth.user.id} />
    }
    if (status !== 'ready') return <LoadMessage status={status} what="the bags" onRetry={retry} />
    if (isCheckout) return <CheckoutScreen lines={cart.lines} onEditCart={openCart} onChanged={refresh} offline={offlineSince !== null} />
    if (isDetails) {
      return (
        <ProductDetailsScreen product={product} backTo={lastCategory} onAdd={addToCart}>
          {product && <Reviews key={product.id} productId={product.id} signedIn={auth.user !== null} />}
        </ProductDetailsScreen>
      )
    }
    return <CatalogueScreen products={products} category={category} onAdd={addToCart} />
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
            <a href="#/" aria-current={isShop ? 'page' : undefined} className={navItem}>
              Shop
            </a>
            <button type="button" className={navItem} onClick={openCart}>
              Cart ({cart.count})
            </button>
            <a href="#/orders" aria-current={isOrders ? 'page' : undefined} className={navItem}>
              Orders
            </a>
            <a href="#/account" aria-current={isAccount ? 'page' : undefined} className={navItem}>
              {auth.user ? 'Account' : 'Sign in'}
            </a>
            {auth.role === 'admin' && (
              <a href="#/admin" aria-current={isAdmin ? 'page' : undefined} className={navItem}>
                Admin
              </a>
            )}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        {offlineSince !== null && <OfflineNotice savedAt={offlineSince} onRetry={refresh} />}
        {renderPage()}
      </main>
      <CartSheet cart={cart} open={cartOpen} onOpenChange={setCartOpen} onCheckout={checkOut} />
      <Toaster />
    </div>
  )
}
