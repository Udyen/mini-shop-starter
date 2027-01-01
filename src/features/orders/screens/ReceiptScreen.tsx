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
            <OrderStatusBadge order={order} />
          </div>
          {order.payment_method === 'cod' && order.status === 'pending' && (
            <p>
              Your order is placed. Have {formatPaisa(order.total_paisa)} ready in cash when it arrives.
            </p>
          )}
          {order.stock_conflict && (
            <p className="rounded-lg border bg-card p-4">
              Your payment arrived, but a bag may have sold out at the same moment. The shop is checking this order.
            </p>
          )}
          {order.payment_method === 'khalti' && order.status === 'pending' && (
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
            {order.delivery_fee_paisa > 0 && (
              <div className="flex flex-wrap justify-between gap-2 border-b py-4">
                <p>Delivery</p>
                <p>{formatPaisa(order.delivery_fee_paisa)}</p>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 py-4">
              <p className="font-semibold">Total</p>
              <PriceTag paisa={order.total_paisa} />
            </div>
          </div>
          {order.delivery_address && (
            <section aria-labelledby="delivery-title" className="wrap-anywhere">
              <h2 id="delivery-title" className="text-lg font-semibold">
                Delivery
              </h2>
              <p>{order.delivery_name}</p>
              <p>{order.delivery_phone}</p>
              <p className="whitespace-pre-line">{order.delivery_address}</p>
              <p>{order.delivery_area}</p>
            </section>
          )}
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
