import { Badge } from '@/components/ui/badge'

// TODO - Remove "(sample)" once data/products.ts has real stock counts.
export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge className="text-destructive">Sold out (sample)</Badge>
  if (stock <= 5) return <Badge>Only {stock} left (sample)</Badge>
  return <Badge className="text-success">In stock (sample)</Badge>
}
