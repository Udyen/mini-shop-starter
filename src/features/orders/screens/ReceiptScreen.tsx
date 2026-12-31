import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { LoadMessage } from '@/components/ui/load-message'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { formatDate } from '@/lib/dates'
import { formatPaisa } from '@/lib/money'
import { useLoad } from '@/lib/useLoad'
import { OrderStatusBadge } from '../components/OrderStatusBadge'
import { getReceipt } from '../data/orders'

export function ReceiptScreen({ orderId }: { orderId: string }) {
  const { state, retry } = useLoad(useCallback(() => getReceipt(orderId), [orderId]))
  const order = state.status === 'ready' ? state.data : null

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6">
      <Button asChild variant="outline">
        <a href="#/orders">Back to my orders</a>
      </Button>
      {state.status !== 'ready' ? (
        <LoadMessage status={state.status} what="this order" onRetry={retry} />
      ) : !order ? (
        <h1 className="text-2xl font-semibold">We could not find that order</h1>
      ) : (
        <>
          <div className="flex flex-col items-start gap-2">
            <h1 className="text-2xl font-semibold">{order.status === 'paid' ? 'Receipt' : 'Order'}</h1>
            <p className="text-muted-foreground">{formatDate(order.created_at)}</p>
            <OrderStatusBadge status={order.status} />
          </div>
          {order.stock_conflict && (
            <p className="rounded-lg border bg-card p-4">
              Your payment arrived, but a bag may have sold out at the same moment. The shop is checking this order.
            </p>
          )}
          {order.status === 'pending' && (
            <Button asChild>
              <a href={`#/payment/${order.id}`}>Check payment</a>
            </Button>
          )}
          <div className="w-full rounded-lg border bg-card px-4 shadow-sm">
            <ul>
              {order.order_items.map((item) => (
                <li key={item.id} className="flex flex-wrap justify-between gap-2 border-b py-4">
                  <div className="min-w-0 wrap-anywhere">
                    <p className="font-semibold">{item.product_name}</p>
                    <p className="text-muted-foreground">
                      {item.quantity} × {formatPaisa(item.unit_price_paisa)}
                    </p>
                  </div>
                  <p>{formatPaisa(item.unit_price_paisa * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-2 py-4">
              <p className="font-semibold">Total</p>
              <PriceTag paisa={order.total_paisa} />
            </div>
          </div>
          <dl className="text-sm text-muted-foreground">
            <dt className="font-semibold">Order number</dt>
            <dd className="wrap-anywhere">{order.id}</dd>
            {order.transaction_id && (
              <>
                <dt className="mt-2 font-semibold">Khalti test transaction</dt>
                <dd className="wrap-anywhere">{order.transaction_id}</dd>
              </>
            )}
          </dl>
        </>
      )}
    </div>
  )
}
