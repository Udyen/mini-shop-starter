import { Button } from '@/components/ui/button'
import { LoadMessage } from '@/components/ui/load-message'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { formatDate } from '@/lib/dates'
import { useLoad } from '@/lib/useLoad'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { listOrders } from '../data/orders'

export function OrdersScreen() {
  const { state, retry } = useLoad(listOrders)

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6">
      <h1 className="text-2xl font-semibold">My orders</h1>
      {state.status !== 'ready' ? (
        <LoadMessage status={state.status} what="your orders" onRetry={retry} />
      ) : state.data.length === 0 ? (
        <>
          <p>You have no orders yet. When you buy a bag, its receipt will be here.</p>
          <Button asChild>
            <a href="#/">See all bags</a>
          </Button>
        </>
      ) : (
        <ul className="flex w-full flex-col gap-4">
          {state.data.map((order) => (
            <li key={order.id} className="flex flex-col items-start gap-2 rounded-lg border bg-card p-4 shadow-sm">
              <h2 className="text-lg font-semibold">{formatDate(order.created_at)}</h2>
              <PriceTag paisa={order.total_paisa} />
              <OrderStatusBadge status={order.status} />
              <Button asChild variant="outline">
                <a href={`#/orders/${order.id}`} aria-label={`See the order from ${formatDate(order.created_at)}`}>
                  See order
                </a>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
