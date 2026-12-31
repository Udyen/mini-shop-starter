import { cn } from '@/lib/utils'
import { isSampleDrawing, productPhotoUrl } from '../data/productPhoto'
import type { Product } from '../types'

type ProductPhotoProps = {
  product: Pick<Product, 'name' | 'image_path'>
  className?: string
}

export function ProductPhoto({ product, className }: ProductPhotoProps) {
  const url = productPhotoUrl(product.image_path)
  if (!url) {
    return (
      <div className={cn('flex aspect-4/3 w-full items-center justify-center bg-muted text-muted-foreground', className)}>
        Photo coming soon
      </div>
    )
  }
  return (
    <img
      src={url}
      alt={`${isSampleDrawing(product.image_path) ? 'Placeholder drawing' : 'Photo'} of the ${product.name}`}
      width={400}
      height={300}
      crossOrigin="anonymous"
      className={cn('aspect-4/3 w-full object-cover', className)}
    />
  )
}
