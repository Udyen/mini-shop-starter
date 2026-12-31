import { Badge } from '@/components/ui/badge'

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge className="text-destructive">Sold out</Badge>
  if (stock <= 5) return <Badge>Only {stock} left</Badge>
  return <Badge className="text-success">In stock</Badge>
}
