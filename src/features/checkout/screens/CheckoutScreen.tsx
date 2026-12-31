import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { CartSummary } from '@/features/cart/components/CartSummary'
import type { CartLine } from '@/features/cart/types'
import { formatPaisa } from '@/lib/money'
import { startPayment } from '../data/payment'

const messages = {
  changed: 'A price or the stock changed. Check your order again before you pay.',
  'signed-out': 'Your sign-in ended. Sign in again to pay.',
  failed: 'We could not start the payment, and you have not been charged. Please try again.',
}

type CheckoutScreenProps = {
  lines: CartLine[]
  onEditCart: () => void
  /** Loads the latest prices and stock. */
  onChanged: () => void
  offline: boolean
}

export function CheckoutScreen({ lines, onEditCart, onChanged, offline }: CheckoutScreenProps) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<keyof typeof messages | null>(null)

  async function pay() {
    setBusy(true)
    setProblem(null)
    const result = await startPayment(lines)
    if ('paymentUrl' in result) {
      window.location.assign(result.paymentUrl)
      return
    }
    if (result.problem === 'changed') onChanged()
    setProblem(result.problem)
    setBusy(false)
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Check your order</h1>
      {problem && (
        <p role="alert" className="text-destructive">
          {messages[problem]}
        </p>
      )}
      {lines.length === 0 ? (
        <div className="flex flex-col items-start gap-4">
          <p>Your cart is empty, so there is nothing to pay for yet.</p>
          <Button asChild>
            <a href="#/">See all bags</a>
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-lg border bg-card px-4 shadow-sm">
            <ul>
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="flex flex-wrap justify-between gap-2 border-b py-4">
                  <div className="min-w-0 wrap-anywhere">
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-muted-foreground">
                      {quantity} × {formatPaisa(product.price_paisa)}
                    </p>
                  </div>
                  <p>{formatPaisa(product.price_paisa * quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="py-4">
              <CartSummary items={lines} />
            </div>
          </div>
          <p className="text-muted-foreground">
            This is a test shop. Khalti opens in test mode, no real money is taken and no bag is delivered.
          </p>
          <div className="flex flex-col gap-2 md:flex-row-reverse">
            <Button className="flex-1" disabled={busy || offline} onClick={pay}>
              {offline ? 'Go online to pay' : busy ? 'Opening Khalti...' : 'Pay with Khalti (test)'}
            </Button>
            <Button className="flex-1" variant="outline" disabled={busy} onClick={onEditCart}>
              Change cart
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
