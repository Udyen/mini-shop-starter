import { Button } from '@/components/ui/button'

type CatalogueStatusProps = {
  status: 'loading' | 'error'
  onRetry: () => void
}

export function CatalogueStatus({ status, onRetry }: CatalogueStatusProps) {
  if (status === 'loading') return <p role="status">Loading bags...</p>
  return (
    <div className="flex flex-col items-start gap-4 rounded-lg border bg-card p-4">
      <p role="alert" className="text-destructive">
        We could not load the bags. Check your internet connection and try again.
      </p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  )
}
