import { supabase } from '@/lib/supabase'

export const photoBucket = 'product-images'

/** Sample drawings live in public/ and start with "/". Uploaded photos live in Supabase Storage. */
export function isSampleDrawing(imagePath: string) {
  return imagePath.startsWith('/')
}

export function productPhotoUrl(imagePath: string): string | null {
  if (!imagePath) return null
  if (isSampleDrawing(imagePath)) return imagePath
  return supabase?.storage.from(photoBucket).getPublicUrl(imagePath).data.publicUrl ?? null
}
