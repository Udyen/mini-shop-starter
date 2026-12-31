import { useCallback, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { useLoad } from '@/lib/useLoad'
import { finishPaying, verifyPayment } from '../data/payment'

const texts = {
  paid: { title: 'Payment received', body: 'Thank you! Your test payment is complete and your receipt is ready.' },
  pending: {
    title: 'Payment not confirmed yet',
    body: 'Khalti has not confirmed this payment. Wait a minute and check again. Please do not pay twice.',
  },
  failed: { title: 'Payment not completed', body: 'The payment was cancelled or ran out of time. You can try again from your cart.' },
  'not-found': { title: 'We could not find that order', body: 'Look in My orders for the orders on this account.' },
  error: { title: 'We could not check the payment', body: 'Check your internet connection and try again. Please do not pay twice.' },
}

type PaymentReturnScreenProps = {
  orderId: string
  /** Runs when the bags in the current cart have been paid for. */
  onPaid: () => void
}

export function PaymentReturnScreen({ orderId, onPaid }: PaymentReturnScreenProps) {
  const { state, retry } = useLoad(useCallback(() => verifyPayment(orderId), [orderId]))
  const result = state.status === 'ready' ? state.data : state.status === 'error' ? 'error' : null

  useEffect(() => {
    if (result === 'paid' && finishPaying(orderId)) onPaid()
  }, [result, orderId, onPaid])

  if (!result) return <p role="status">Checking your payment with Khalti...</p>
  const canRetry = result === 'pending' || result === 'error'

  return (
    <div role="status" className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h1 className="text-2xl font-semibold">{texts[result].title}</h1>
      <p>{texts[result].body}</p>
      {canRetry && <Button onClick={retry}>Check again</Button>}
      {result === 'failed' && (
        <Button asChild>
          <a href="#/checkout">Back to checkout</a>
        </Button>
      )}
      <Button asChild variant={result === 'paid' ? 'default' : 'outline'}>
        <a href={result === 'paid' ? `#/orders/${orderId}` : '#/orders'}>
          {result === 'paid' ? 'See receipt' : 'My orders'}
        </a>
      </Button>
    </div>
  )
}
