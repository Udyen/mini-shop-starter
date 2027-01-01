import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import type { Cart } from '../data/useCart'
import { CartSummary } from './CartSummary'
import { QuantityStepper } from './QuantityStepper'

type CartSheetProps = {
  cart: Cart
  open: boolean
  onOpenChange: (open: boolean) => void
  onCheckout?: () => void
}

export function CartSheet({ cart, open, onOpenChange, onCheckout }: CartSheetProps) {
  const title = useRef<HTMLHeadingElement>(null)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          title.current?.focus()
        }}
      >
        <div className="flex items-center justify-between gap-4 border-b p-4">
          <SheetTitle ref={title} tabIndex={-1} className="outline-none">
            Your cart
          </SheetTitle>
          <SheetClose asChild>
            <Button variant="outline">Close</Button>
          </SheetClose>
        </div>
        {cart.lines.length === 0 ? (
          <div className="flex flex-col items-start gap-4 p-4">
            <SheetDescription>Your cart is empty. Add a bag you like and it will wait here.</SheetDescription>
            <SheetClose asChild>
              <Button>Keep looking</Button>
            </SheetClose>
          </div>
        ) : (
          <>
            <SheetDescription className="sr-only">Change quantities or remove bags.</SheetDescription>
            <ul className="flex-1 overflow-y-auto px-4">
              {cart.lines.map(({ product, quantity }) => (
                <li key={product.id} className="flex flex-col gap-2 border-b py-4 last:border-0">
                  <h3 className="text-lg font-semibold">{product.name}</h3>
                  <PriceTag paisa={product.price_paisa * quantity} />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <QuantityStepper
                      label={product.name}
                      value={quantity}
                      max={product.stock}
                      onChange={(next) => cart.setQuantity(product.id, next)}
                    />
                    <Button
                      variant="outline"
                      aria-label={`Remove ${product.name}`}
                      onClick={() => {
                        cart.remove(product.id)
                        // The button disappears, so keep keyboard focus inside the cart.
                        title.current?.focus()
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                  {quantity >= product.stock && (
                    <p className="text-sm text-muted-foreground">That is all we have in stock.</p>
                  )}
                </li>
              ))}
            </ul>
            <div className="border-t p-4">
              <CartSummary items={cart.lines} onCheckout={onCheckout} />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
