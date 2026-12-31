// The only server function. It starts and verifies Khalti sandbox payments.
// Never trust prices, totals or success messages from the browser.
import { createClient } from '@supabase/supabase-js'

// Fixed on purpose: this shop only takes test payments.
const khaltiUrl = 'https://dev.khalti.com/api/v2/epayment'
const khaltiTimeoutMs = 15_000

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const maxLines = 50
const maxQuantity = 1000

type Item = { product_id: string; quantity: number }
type Order = {
  id: string
  total_paisa: number
  status: 'pending' | 'paid' | 'failed'
  pidx: string | null
}

function reply(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

function setting(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

function connect() {
  return createClient(setting('VITE_SUPABASE_URL'), setting('SUPABASE_SECRET_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
type Database = ReturnType<typeof connect>

/** Khalti reports expired and cancelled payments with status 400, so always read the body. */
async function askKhalti(path: 'initiate' | 'lookup', body: Record<string, unknown>) {
  const response = await fetch(`${khaltiUrl}/${path}/`, {
    method: 'POST',
    headers: { Authorization: `Key ${setting('KHALTI_SECRET_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(khaltiTimeoutMs),
  })
  const data: unknown = await response.json()
  if (typeof data !== 'object' || data === null) throw new Error('Unexpected Khalti reply')
  return data as Record<string, unknown>
}

function readItems(value: unknown): Item[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > maxLines) return null
  const quantities = new Map<string, number>()
  for (const item of value as unknown[]) {
    if (typeof item !== 'object' || item === null) return null
    const { productId, quantity } = item as Record<string, unknown>
    if (typeof productId !== 'string' || !uuidPattern.test(productId)) return null
    if (typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1) return null
    const id = productId.toLowerCase()
    const combined = (quantities.get(id) ?? 0) + quantity
    if (combined > maxQuantity) return null
    quantities.set(id, combined)
  }
  return [...quantities].map(([product_id, quantity]) => ({ product_id, quantity }))
}

async function start(db: Database, userId: string, body: Record<string, unknown>) {
  const items = readItems(body.items)
  const expected = body.expectedTotalPaisa
  if (!items || typeof expected !== 'number' || !Number.isInteger(expected) || expected < 1 || expected > 2_147_483_647) {
    return reply(400, { error: 'bad_request' })
  }
  const shopUrl = new URL(setting('SHOP_URL')).origin

  const { data: created, error } = await db.rpc('create_order', {
    p_user_id: userId,
    p_items: items,
    p_expected_total_paisa: expected,
  })
  if (error) throw error
  if (created.result !== 'created') return reply(409, { error: created.result })

  const orderId: string = created.order_id
  try {
    const payment = await askKhalti('initiate', {
      return_url: `${shopUrl}/payment-return`,
      website_url: shopUrl,
      amount: created.total_paisa,
      purchase_order_id: orderId,
      purchase_order_name: 'Jhola Ghar test order',
    })
    if (typeof payment.pidx !== 'string' || typeof payment.payment_url !== 'string') {
      throw new Error('Khalti did not start the payment')
    }
    // Save the payment ID before the buyer can pay.
    const { error: saveError } = await db.from('orders').update({ pidx: payment.pidx }).eq('id', orderId)
    if (saveError) throw saveError
    return reply(200, { orderId, paymentUrl: payment.payment_url })
  } catch (problem) {
    // The buyer never received a payment link, so this order cannot be paid.
    await db.from('orders').update({ status: 'failed' }).eq('id', orderId).eq('status', 'pending')
    throw problem
  }
}

async function verify(db: Database, userId: string, body: Record<string, unknown>) {
  const { orderId } = body
  if (typeof orderId !== 'string' || !uuidPattern.test(orderId)) return reply(404, { error: 'not_found' })
  const { data: order, error } = await db
    .from('orders')
    .select('id, total_paisa, status, pidx')
    .eq('id', orderId)
    .eq('user_id', userId)
    .maybeSingle<Order>()
  if (error) throw error
  if (!order) return reply(404, { error: 'not_found' })
  if (order.status !== 'pending' || !order.pidx) return reply(200, { status: order.status })

  const payment = await askKhalti('lookup', { pidx: order.pidx })
  if (payment.pidx !== order.pidx) return reply(200, { status: 'pending' })

  if (payment.status === 'Completed') {
    if (payment.total_amount !== order.total_paisa || typeof payment.transaction_id !== 'string' || !payment.transaction_id) {
      console.error('Payment needs a manual check: amount or transaction does not match, order', order.id)
      return reply(200, { status: 'pending' })
    }
    const { data: status, error: confirmError } = await db.rpc('confirm_payment', {
      p_order_id: order.id,
      p_pidx: order.pidx,
      p_transaction_id: payment.transaction_id,
      p_amount_paisa: payment.total_amount,
    })
    if (confirmError) {
      console.error('Payment needs a manual check: could not confirm order', order.id, confirmError.code)
      return reply(200, { status: 'pending' })
    }
    return reply(200, { status })
  }

  if (payment.status === 'Expired' || payment.status === 'User canceled' || payment.status === 'Refunded') {
    const { error: failError } = await db
      .from('orders')
      .update({ status: 'failed' })
      .eq('id', order.id)
      .eq('status', 'pending')
    if (failError) throw failError
    return reply(200, { status: 'failed' })
  }
  // Pending, Initiated and anything unknown stay pending until Khalti is sure.
  return reply(200, { status: 'pending' })
}

export async function POST(request: Request) {
  try {
    const token = /^Bearer (.+)$/.exec(request.headers.get('authorization') ?? '')?.[1]
    if (!token) return reply(401, { error: 'signed_out' })
    const db = connect()
    const { data, error } = await db.auth.getUser(token)
    if (error || !data.user) {
      // Only a rejected token means signed out. An outage should not look like one.
      return error?.status && error.status >= 500 ? reply(503, { error: 'unavailable_now' }) : reply(401, { error: 'signed_out' })
    }

    const body: unknown = await request.json().catch(() => null)
    if (typeof body !== 'object' || body === null) return reply(400, { error: 'bad_request' })
    const fields = body as Record<string, unknown>
    if (fields.action === 'start') return await start(db, data.user.id, fields)
    if (fields.action === 'verify') return await verify(db, data.user.id, fields)
    return reply(400, { error: 'bad_request' })
  } catch (problem) {
    console.error('Payment request failed:', problem instanceof Error ? problem.message : 'database error')
    return reply(502, { error: 'unavailable_now' })
  }
}
