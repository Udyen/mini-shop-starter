import { photoBucket } from '@/features/catalog/data/productPhoto'
import type { Product } from '@/features/catalog/types'
import { supabase } from '@/lib/supabase'

const columns = 'id, name, description, price_paisa, stock, image_path, active, category, material'

export type ProductChanges = Partial<Omit<Product, 'id'>>

function client() {
  if (!supabase) throw new Error('Supabase is not set up')
  return supabase
}

/** Row Level Security returns hidden bags to admins only. */
export async function listAllProducts(): Promise<Product[]> {
  const { data, error } = await client().from('products').select(columns).order('name').retry(false)
  if (error) throw error
  return data
}

export async function saveProduct(id: string | null, changes: ProductChanges) {
  const products = client().from('products')
  // Asking for the saved row turns a blocked change into an error.
  const { error } = id
    ? await products.update(changes).eq('id', id).select('id').single()
    : await products.insert(changes).select('id').single()
  if (error) throw error
}

// The product-images bucket in supabase/schema.sql enforces the same limits.
const extensions: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
export const photoTypes = Object.keys(extensions).join(',')
const maxPhotoBytes = 2 * 1024 * 1024

/** Returns a message when the photo cannot be used. */
export function checkPhoto(file: File): string | null {
  if (!(file.type in extensions)) return 'Choose a JPG, PNG or WebP photo.'
  if (file.size > maxPhotoBytes) return 'Choose a photo smaller than 2 MB.'
  return null
}

/** Uploads under a new name each time, so an old photo is never replaced by accident. */
export async function uploadPhoto(file: File): Promise<string> {
  const path = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extensions[file.type]}`
  const { error } = await client().storage.from(photoBucket).upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}
