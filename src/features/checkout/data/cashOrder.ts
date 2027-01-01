import type { CartLine } from '@/features/cart/types'
import { cartTotalPaisa } from '@/features/cart/types'
import { supabase } from '@/lib/supabase'

/** Shown to the buyer. place_cod_order in supabase/schema.sql sets the real fee and refuses a different total. */
export const deliveryFeePaisa = 10_000

/** Short form for the top bar and footer, such as "NPR 100". */
export const deliveryFeeText = `NPR ${deliveryFeePaisa / 100}`

export const deliveryAreas = ['Kathmandu', 'Lalitpur', 'Bhaktapur'] as const

export type DeliveryDetails = { name: string; phone: string; area: string; address: string }

export type OrderProblem = 'changed' | 'signed-out' | 'too-many' | 'details' | 'failed'
export type PlaceResult = { orderId: string } | { problem: OrderProblem }

const problems: Record<string, OrderProblem> = {
  unavailable: 'changed',
  quote_changed: 'changed',
  signed_out: 'signed-out',
  too_many: 'too-many',
  bad_details: 'details',
}

/** Accepts spaces, dashes and +977. Returns ten digits, or null if it is not a Nepali mobile number. */
export function cleanPhone(text: string): string | null {
  const digits = text.replace(/[\s()-]/g, '').replace(/^(\+|00)?977(?=\d{10}$)/, '')
  return /^9[78]\d{8}$/.test(digits) ? digits : null
}

/** crypto.randomUUID is missing when a phone opens the shop over plain http, so build the ID here. */
function newOrderId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

// Trying the same order again reuses its ID, so a lost reply cannot create it twice.
let lastTry = { request: '', orderId: '' }

/** Sends IDs and quantities. The database works out the real price and uses the signed-in buyer. */
export async function placeCashOrder(lines: CartLine[], details: DeliveryDetails): Promise<PlaceResult> {
  if (!supabase) return { problem: 'failed' }
  const order = {
    p_items: lines.map(({ product, quantity }) => ({ product_id: product.id, quantity })),
    p_expected_total_paisa: cartTotalPaisa(lines) + deliveryFeePaisa,
    p_name: details.name,
    p_phone: details.phone,
    p_area: details.area,
    p_address: details.address,
  }
  const request = JSON.stringify(order)
  if (request !== lastTry.request) lastTry = { request, orderId: newOrderId() }
  const { orderId } = lastTry

  try {
    const { data, error } = await supabase.rpc('place_cod_order', { p_order_id: orderId, ...order })
    if (error) return { problem: 'failed' }
    if (data?.result === 'created') {
      lastTry = { request: '', orderId: '' }
      return { orderId }
    }
    return { problem: problems[data?.result] ?? 'failed' }
  } catch {
    return { problem: 'failed' }
  }
}
