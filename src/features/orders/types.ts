export type OrderStatus = 'pending' | 'paid' | 'failed'

export type Order = {
  id: string
  total_paisa: number
  status: OrderStatus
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
  order_items: OrderItem[]
}
