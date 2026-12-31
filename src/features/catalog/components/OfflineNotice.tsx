import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/dates'

type OfflineNoticeProps = {
  savedAt: number
  onRetry: () => void
}

export function OfflineNotice({ savedAt, onRetry }: OfflineNoticeProps) {
  return (
    <div role="status" className="mb-6 flex flex-col items-start gap-2 rounded-lg border bg-card p-4">
      <p className="font-semibold">Offline prices, saved {formatDate(savedAt)}</p>
      <p>Prices and stock may have changed. You can pay when you are back online.</p>
      <Button variant="outline" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}
