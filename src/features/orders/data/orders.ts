import { supabase } from '@/lib/supabase'
import type { Order, Receipt } from '../types'

// Row Level Security returns a customer's own orders. The shop owner can read everyone's.

export async function listOrders(): Promise<Order[]> {
  if (!supabase) return []
  const userId = (await supabase.auth.getSession()).data.session?.user.id
  if (!userId) return []
  const { data, error } = await supabase
    .from('orders')
    .select('id, total_paisa, status, payment_method, created_at')
    // Keeps other people's orders out of the owner's own list.
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .retry(false)
  if (error) throw error
  return data
}

export async function getReceipt(id: string): Promise<Receipt | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('orders')
    .select(
      'id, total_paisa, status, payment_method, created_at, transaction_id, stock_conflict, delivery_fee_paisa, delivery_name, delivery_phone, delivery_area, delivery_address, order_items(id, product_name, unit_price_paisa, quantity)',
    )
    .eq('id', id)
    .retry(false)
    .maybeSingle<Receipt>()
  // 22P02 means the address does not contain a real order ID.
  if (error && error.code !== '22P02') throw error
  return data
}
