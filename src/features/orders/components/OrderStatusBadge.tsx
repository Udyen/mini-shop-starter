import { Badge } from '@/components/ui/badge'
import type { OrderStatus } from '../types'

const looks: Record<OrderStatus, { label: string; className?: string }> = {
  pending: { label: 'Payment pending' },
  paid: { label: 'Paid', className: 'text-success' },
  failed: { label: 'Payment failed', className: 'text-destructive' },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={looks[status].className}>{looks[status].label}</Badge>
}
