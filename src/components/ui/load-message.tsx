import { Button } from '@/components/ui/button'

type LoadMessageProps = {
  status: 'loading' | 'error'
  /** What is being loaded, such as "your orders". */
  what: string
  onRetry: () => void
}

export function LoadMessage({ status, what, onRetry }: LoadMessageProps) {
  if (status === 'loading') return <p role="status">Loading {what}...</p>
  return (
    <div className="flex flex-col items-start gap-4 rounded-lg border bg-card p-4">
      <p role="alert" className="text-destructive">
        We could not load {what}. Check your internet connection and try again.
      </p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
