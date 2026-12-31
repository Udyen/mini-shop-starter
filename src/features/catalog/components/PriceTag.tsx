import { formatPaisa } from '@/lib/money'

export function PriceTag({ paisa }: { paisa: number }) {
  return <p className="text-lg font-semibold text-primary">{formatPaisa(paisa)}</p>
}
