export type OrderStatus = 'pending' | 'paid' | 'failed' | 'cancelled'

export type Order = {
  id: string
  total_paisa: number
  status: OrderStatus
  payment_method: 'khalti' | 'cod'
  created_at: string
}

export type OrderItem = {
  id: string
  product_name: string
  unit_price_paisa: number
  quantity: number
}

export type Receipt = Order & {
  transaction_id: string | null
  stock_conflict: boolean
  delivery_fee_paisa: number
  /** Empty for Khalti orders. */
  delivery_name: string | null
  delivery_phone: string | null
  delivery_area: string | null
  delivery_address: string | null
  order_items: OrderItem[]
}
