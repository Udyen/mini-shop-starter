import { useCallback } from 'react'
import { LoadMessage } from '@/components/ui/load-message'
import { formatDate } from '@/lib/dates'
import { useLoad } from '@/lib/useLoad'
import { canReview, listReviews } from '../data/reviews'
import { ReviewForm } from './ReviewForm'
import { Stars } from './Stars'

type ReviewsProps = {
  productId: string
  signedIn: boolean
}

export function Reviews({ productId, signedIn }: ReviewsProps) {
  const load = useCallback(
    async () => ({
      reviews: await listReviews(productId),
      mayReview: signedIn && (await canReview(productId)),
    }),
    [productId, signedIn],
  )
  const { state, retry } = useLoad(load)

  return (
    <section aria-labelledby="reviews-title" className="flex w-full flex-col items-start gap-4">
      <h2 id="reviews-title" className="text-2xl font-semibold">
        Reviews
      </h2>
      {state.status !== 'ready' ? (
        <LoadMessage status={state.status} what="reviews" onRetry={retry} />
      ) : (
        <>
          {state.data.reviews.length === 0 ? (
            <p className="text-muted-foreground">No reviews yet. Buyers can review a bag after paying for it.</p>
          ) : (
            <Stars
              rating={state.data.reviews.reduce((sum, { rating }) => sum + rating, 0) / state.data.reviews.length}
            />
          )}
          {state.data.mayReview && (
            <div className="w-full max-w-2xl">
              <ReviewForm productId={productId} onAdded={retry} />
            </div>
          )}
          <ul className="flex w-full max-w-2xl flex-col gap-4">
            {state.data.reviews.map((review) => (
              <li key={review.id} className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-sm">
                <Stars rating={review.rating} />
                <p className="whitespace-pre-line wrap-anywhere">{review.comment}</p>
                <p className="text-sm text-muted-foreground">Verified buyer, {formatDate(review.created_at)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
