import { useState, type PointerEvent } from 'react'
import { productPhotoUrl } from '../data/productPhoto'
import type { Product } from '../types'
import { ProductPhoto } from './ProductPhoto'

const zoom = 2.5
/** Smallest and largest width of the zoom window in pixels. */
const smallest = 224
const largest = 320
/** Space around the zoom window. */
const gap = 20

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max)
}

/**
 * Moving the mouse over the photo shows that spot enlarged in the empty space left of the photo.
 * On screens with no room there, the window sits beside the mouse instead.
 */
export function PhotoZoom({ product }: { product: Product }) {
  const [mouse, setMouse] = useState<{ x: number; y: number; photo: number; room: number } | null>(null)
  const url = productPhotoUrl(product.image_path)

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    setMouse({ x: event.clientX - box.left, y: event.clientY - box.top, photo: box.width, room: box.left - gap * 2 })
  }

  const fitsLeft = mouse !== null && mouse.room >= smallest
  const size = fitsLeft ? Math.min(mouse.room, largest) : smallest

  // Put the spot under the mouse in the middle, without going past the edges of the photo.
  const shift = (position: number, photo: number) => clamp(size / 2 - position * zoom, size - photo * zoom, 0)

  return (
    <div className="flex flex-col gap-2">
      <div
        data-zoom-photo
        className="relative md:cursor-crosshair"
        onPointerMove={url ? follow : undefined}
        onPointerLeave={() => setMouse(null)}
      >
        <ProductPhoto product={product} className="aspect-square rounded-md bg-muted" />
        {url && mouse && (
          <div
            data-zoom-window
            aria-hidden="true"
            className="pointer-events-none absolute z-10 hidden overflow-hidden rounded-md opacity-75 shadow-lg ring-1 ring-border md:block"
            style={{
              width: size,
              height: size,
              left: fitsLeft ? -size - gap : mouse.x + gap,
              top: clamp(mouse.y - size / 2, 0, mouse.photo - size),
            }}
          >
            <img
              src={url}
              alt=""
              crossOrigin="anonymous"
              className="absolute max-w-none object-cover"
              style={{
                width: mouse.photo * zoom,
                height: mouse.photo * zoom,
                left: shift(mouse.x, mouse.photo),
                top: shift(mouse.y, mouse.photo),
              }}
            />
          </div>
        )}
      </div>
      {url && <p className="hidden text-center text-sm text-muted-foreground md:block">Move your mouse over the photo to zoom in</p>}
    </div>
  )
}
