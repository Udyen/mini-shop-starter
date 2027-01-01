import { Badge } from '@/components/ui/badge'
import type { Order, OrderStatus } from '../types'

const looks: Record<OrderStatus, { label: string; className?: string }> = {
  pending: { label: 'Payment pending' },
  paid: { label: 'Paid', className: 'text-success' },
  failed: { label: 'Payment failed', className: 'text-destructive' },
  cancelled: { label: 'Cancelled', className: 'text-destructive' },
}

export function OrderStatusBadge({ order }: { order: Pick<Order, 'status' | 'payment_method'> }) {
  const { label, className } = looks[order.status]
  const payLater = order.status === 'pending' && order.payment_method === 'cod'
  return <Badge className={className}>{payLater ? 'Pay on delivery' : label}</Badge>
}
