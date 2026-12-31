import { supabase } from '@/lib/supabase'
import type { Order, Receipt } from '../types'

// Row Level Security returns only the signed-in customer's own orders.

export async function listOrders(): Promise<Order[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('orders')
    .select('id, total_paisa, status, created_at')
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
      'id, total_paisa, status, created_at, transaction_id, stock_conflict, order_items(id, product_name, unit_price_paisa, quantity)',
    )
    .eq('id', id)
    .retry(false)
    .maybeSingle<Receipt>()
  // 22P02 means the address does not contain a real order ID.
  if (error && error.code !== '22P02') throw error
  return data
}
