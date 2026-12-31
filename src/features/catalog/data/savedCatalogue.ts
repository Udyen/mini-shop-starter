import type { Product } from '../types'
import { productPhotoUrl } from './productPhoto'

const storageKey = 'jhola-catalogue'
/** vite.config.ts reads photos from a cache with this same name when offline. */
const photoCache = 'product-photos'

export type SavedCatalogue = { products: Product[]; savedAt: number }

export function readSavedCatalogue(): SavedCatalogue | null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null') as SavedCatalogue | null
    return saved && Array.isArray(saved.products) && typeof saved.savedAt === 'number' ? saved : null
  } catch {
    return null
  }
}

/** Keeps the public catalogue for offline browsing. Never save accounts, orders or payments. */
export function saveCatalogue(products: Product[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ products, savedAt: Date.now() } satisfies SavedCatalogue))
  } catch {
    // Storage can be full or blocked. The shop still works online.
  }
  void savePhotos(products).catch(() => undefined)
}

async function savePhotos(products: Product[]) {
  if (!('caches' in window)) return
  const cache = await caches.open(photoCache)
  // Drawings in public/ are already saved with the app files.
  const wanted = products
    .map(({ image_path }) => productPhotoUrl(image_path))
    .filter((url) => url !== null)
    .filter((url) => !url.startsWith('/'))
  const saved = (await cache.keys()).map((request) => request.url)
  await Promise.all([
    ...saved.filter((url) => !wanted.includes(url)).map((url) => cache.delete(url)),
    ...wanted.filter((url) => !saved.includes(url)).map((url) => cache.add(url).catch(() => undefined)),
  ])
}
