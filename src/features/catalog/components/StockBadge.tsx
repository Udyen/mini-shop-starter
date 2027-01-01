import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase'

// Local sample bags have made-up stock counts, so say so.
const note = supabase ? '' : ' (sample)'

export function StockBadge({ stock }: { stock: number }) {
  if (stock <= 0) return <Badge className="text-destructive">Sold out{note}</Badge>
  if (stock <= 5) return <Badge>Only {stock} left{note}</Badge>
  return <Badge className="text-success">In stock{note}</Badge>
}
