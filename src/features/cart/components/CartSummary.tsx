import { Button } from '@/components/ui/button'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { cartTotalPaisa, type CartLine } from '../types'

type CartSummaryProps = {
  items: CartLine[]
  onCheckout?: () => void
}

export function CartSummary({ items, onCheckout }: CartSummaryProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold">Estimated total</p>
        <PriceTag paisa={cartTotalPaisa(items)} />
      </div>
      {onCheckout && <Button onClick={onCheckout}>Go to checkout</Button>}
    </div>
  )
}
