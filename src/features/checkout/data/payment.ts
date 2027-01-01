import type { CartLine } from '@/features/cart/types'
import { cartTotalPaisa } from '@/features/cart/types'
import type { OrderStatus } from '@/features/orders/types'
import { supabase } from '@/lib/supabase'

const payingKey = 'jhola-paying'

async function callServer(body: Record<string, unknown>) {
  const session = (await supabase?.auth.getSession())?.data.session
  const response = await fetch('/api/payment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token ?? ''}` },
    body: JSON.stringify(body),
  })
  return { ok: response.ok, data: (await response.json()) as Record<string, unknown> }
}

export type StartResult = { paymentUrl: string } | { problem: 'changed' | 'signed-out' | 'failed' }

/** Sends IDs and quantities. The server works out the real price and refuses if the total differs. */
export async function startPayment(lines: CartLine[]): Promise<StartResult> {
  try {
    const { ok, data } = await callServer({
      action: 'start',
      items: lines.map(({ product, quantity }) => ({ productId: product.id, quantity })),
      expectedTotalPaisa: cartTotalPaisa(lines),
    })
    if (ok && typeof data.paymentUrl === 'string' && typeof data.orderId === 'string') {
      sessionStorage.setItem(payingKey, data.orderId)
      return { paymentUrl: data.paymentUrl }
    }
    if (data.error === 'quote_changed' || data.error === 'unavailable') return { problem: 'changed' }
    if (data.error === 'signed_out') return { problem: 'signed-out' }
  } catch {
    // Fall through to the general message.
  }
  return { problem: 'failed' }
}

export async function verifyPayment(orderId: string): Promise<Exclude<OrderStatus, 'cancelled'> | 'not-found' | 'error'> {
  try {
    const { ok, data } = await callServer({ action: 'verify', orderId })
    if (ok && (data.status === 'paid' || data.status === 'pending' || data.status === 'failed')) return data.status
    return data.error === 'not_found' ? 'not-found' : 'error'
  } catch {
    return 'error'
  }
}

/** True once, for the order this cart was used to pay for. Reopening an old receipt must not empty a new cart. */
export function finishPaying(orderId: string) {
  if (sessionStorage.getItem(payingKey) !== orderId) return false
  sessionStorage.removeItem(payingKey)
  return true
}

/** Khalti returns to /payment-return?purchase_order_id=... Swap that for one of our # addresses. */
export function openPaymentReturn() {
  if (window.location.pathname !== '/payment-return') return
  const orderId = new URLSearchParams(window.location.search).get('purchase_order_id') ?? ''
  window.history.replaceState(null, '', `/#/payment/${encodeURIComponent(orderId)}`)
}
