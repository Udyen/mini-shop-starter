import { supabase } from '@/lib/supabase'

export type Review = { id: string; rating: number; comment: string; created_at: string }

export async function listReviews(productId: string): Promise<Review[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('reviews')
    .select('id, rating, comment, created_at')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .retry(false)
  if (error) throw error
  return data
}

/** Only buyers with a paid order who have not reviewed this bag yet. */
export async function canReview(productId: string): Promise<boolean> {
  if (!supabase) return false
  const { data } = await supabase.rpc('can_review', { p_product_id: productId })
  return data === true
}

export async function addReview(productId: string, rating: number, comment: string) {
  if (!supabase) throw new Error('Supabase is not set up')
  const { error } = await supabase.from('reviews').insert({ product_id: productId, rating, comment })
  if (error) throw error
}
