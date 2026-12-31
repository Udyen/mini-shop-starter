import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { addReview } from '../data/reviews'

type ReviewFormProps = {
  productId: string
  onAdded: () => void
}

export function ReviewForm({ productId, onAdded }: ReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [problem, setProblem] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const comment = String(new FormData(event.currentTarget).get('comment')).trim()
    if (!rating || !comment) {
      setProblem('Choose 1 to 5 stars and write a few words.')
      return
    }
    setBusy(true)
    setProblem(null)
    try {
      await addReview(productId, rating, comment)
      onAdded()
    } catch {
      setProblem('We could not save your review. Please try again.')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4 rounded-lg border bg-card p-4 shadow-sm">
      <h3 className="text-lg font-semibold">Review your bag</h3>
      <div role="group" aria-label="Your rating" className="flex flex-wrap gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Button
            key={star}
            type="button"
            variant="outline"
            className="px-0 text-primary"
            aria-label={`${star} out of 5`}
            aria-pressed={rating === star}
            onClick={() => setRating(star)}
          >
            <span aria-hidden="true">{star <= rating ? '★' : '☆'}</span>
          </Button>
        ))}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="comment">Your review</Label>
        <Textarea id="comment" name="comment" maxLength={1000} aria-describedby="comment-hint" />
        <p id="comment-hint" className="text-sm text-muted-foreground">
          Everyone can read this. Leave out your name, phone number and address.
        </p>
      </div>
      {problem && (
        <p role="alert" className="text-destructive">
          {problem}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving...' : 'Post review'}
      </Button>
    </form>
  )
}
