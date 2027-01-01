import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { cartTotalPaisa, type CartLine } from '@/features/cart/types'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { formatPaisa } from '@/lib/money'
import { cleanPhone, deliveryAreas, deliveryFeePaisa, placeCashOrder, type OrderProblem } from '../data/cashOrder'

const messages: Record<OrderProblem, string> = {
  changed: 'A price or the stock changed. Check your order, then place it again.',
  'signed-out': 'Your sign-in ended. Sign in again to place your order.',
  'too-many': 'You already have 3 orders on the way. You can order again after one arrives.',
  details: 'Check your delivery details and try again.',
  failed: 'We could not confirm your order. Check your internet connection and try again.',
}

type CheckoutScreenProps = {
  lines: CartLine[]
  onEditCart: () => void
  /** Loads the latest prices and stock. */
  onChanged: () => void
  onPlaced: (orderId: string) => void
  offline: boolean
}

type Errors = Partial<Record<'name' | 'phone' | 'address', string>>

export function CheckoutScreen({ lines, onEditCart, onChanged, onPlaced, offline }: CheckoutScreenProps) {
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<OrderProblem | null>(null)
  const [errors, setErrors] = useState<Errors>({})

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const element = event.currentTarget
    const form = new FormData(element)
    const text = (name: string) => String(form.get(name) ?? '').trim()
    const phone = cleanPhone(text('phone'))

    const found: Errors = {}
    if (!text('name')) found.name = 'Enter your name.'
    if (!phone) found.phone = 'Enter a 10-digit mobile number that starts with 97 or 98.'
    if (text('address').length < 5) found.address = 'Enter your street or tole and a nearby landmark.'
    setErrors(found)
    setProblem(null)
    const [firstWrong] = Object.keys(found)
    if (!phone || firstWrong) {
      element.querySelector<HTMLElement>(`#${firstWrong}`)?.focus()
      return
    }

    setBusy(true)
    const result = await placeCashOrder(lines, {
      name: text('name'),
      phone,
      area: text('area'),
      address: text('address'),
    })
    if ('orderId' in result) {
      onPlaced(result.orderId)
      return
    }
    if (result.problem === 'changed') onChanged()
    setProblem(result.problem)
    setBusy(false)
  }

  const describe = (name: keyof Errors) =>
    errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {}
  const errorText = (name: keyof Errors) =>
    errors[name] && (
      <p id={`${name}-error`} role="alert" className="text-destructive">
        {errors[name]}
      </p>
    )

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-4">
        <h1 className="text-2xl font-semibold">Checkout</h1>
        <p>Your cart is empty, so there is nothing to order yet.</p>
        <Button asChild>
          <a href="#/">See all bags</a>
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Checkout</h1>

      <section aria-labelledby="delivery-title" className="flex flex-col gap-4">
        <h2 id="delivery-title" className="text-lg font-semibold">
          Where should we deliver?
        </h2>
        <div className="flex flex-col gap-1">
          <Label htmlFor="name">Your name</Label>
          <Input id="name" name="name" autoComplete="name" maxLength={100} {...describe('name')} />
          {errorText('name')}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="phone">Mobile number</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={20} {...describe('phone')} />
          {errorText('phone')}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="area">Area</Label>
          <NativeSelect id="area" name="area">
            {deliveryAreas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="address">Street or tole, and a nearby landmark</Label>
          <Textarea id="address" name="address" autoComplete="street-address" maxLength={300} {...describe('address')} />
          {errorText('address')}
        </div>
      </section>

      <section aria-labelledby="order-title" className="flex flex-col gap-4">
        <h2 id="order-title" className="text-lg font-semibold">
          Your order
        </h2>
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
          <div className="flex flex-wrap justify-between gap-2 border-b py-4">
            <p>Delivery</p>
            <p>{formatPaisa(deliveryFeePaisa)}</p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 py-4">
            <p className="font-semibold">Total to pay</p>
            <PriceTag paisa={cartTotalPaisa(lines) + deliveryFeePaisa} />
          </div>
        </div>
      </section>

      <p>Pay in cash when your bag arrives.</p>
      {problem && (
        <p role="alert" className="text-destructive">
          {messages[problem]}
        </p>
      )}
      <div className="flex flex-col gap-2 md:flex-row-reverse">
        <Button type="submit" className="flex-1" disabled={busy || offline}>
          {offline ? 'Go online to order' : busy ? 'Placing your order...' : 'Place order'}
        </Button>
        <Button type="button" className="flex-1" variant="outline" disabled={busy} onClick={onEditCart}>
          Change cart
        </Button>
      </div>
    </form>
  )
}
