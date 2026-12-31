import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CatalogueStatus } from '@/features/catalog/components/CatalogueStatus'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import type { Product } from '@/features/catalog/types'
import { ProductForm } from '../components/ProductForm'
import { listAllProducts } from '../data/adminProducts'

type AdminScreenProps = {
  /** "new", a product ID or nothing for the list. */
  selected?: string
  /** Lets the shop load the change too. */
  onChanged: () => void
}

export function AdminScreen({ selected, onChanged }: AdminScreenProps) {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    listAllProducts().then(
      (rows) => {
        if (!current) return
        setProducts(rows)
        setFailed(false)
      },
      () => current && setFailed(true),
    )
    return () => {
      current = false
    }
  }, [attempt])

  function reload() {
    setProducts(null)
    setFailed(false)
    setAttempt((count) => count + 1)
  }

  if (failed) return <CatalogueStatus status="error" onRetry={reload} />
  if (!products) return <CatalogueStatus status="loading" onRetry={reload} />

  if (selected) {
    const product = products.find((item) => item.id === selected)
    const isNew = selected === 'new'
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-start gap-6">
        <Button asChild variant="outline">
          <a href="#/admin">Back to all bags</a>
        </Button>
        <h1 className="text-2xl font-semibold">
          {isNew ? 'Add a bag' : product ? `Edit ${product.name}` : 'We could not find that bag'}
        </h1>
        {(isNew || product) && (
          <div className="w-full">
            <ProductForm
              key={selected}
              product={product}
              onSaved={() => {
                toast('Bag saved')
                reload()
                onChanged()
                window.location.hash = '#/admin'
              }}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-6">
      <h1 className="text-2xl font-semibold">Manage bags</h1>
      <Button asChild>
        <a href="#/admin/new">Add a bag</a>
      </Button>
      {products.length === 0 ? (
        <p>There are no bags yet. Add your first one.</p>
      ) : (
        <ul className="grid w-full gap-4 md:grid-cols-2">
          {products.map((product) => (
            <li key={product.id} className="flex flex-col items-start gap-2 rounded-lg border bg-card p-4 shadow-sm">
              <h2 className="text-lg font-semibold wrap-anywhere">{product.name}</h2>
              <PriceTag paisa={product.price_paisa} />
              <div className="flex flex-wrap gap-2">
                <Badge>{product.stock} in stock</Badge>
                <Badge className={product.active ? 'text-success' : 'text-destructive'}>
                  {product.active ? 'Showing in shop' : 'Hidden'}
                </Badge>
              </div>
              <Button asChild variant="outline">
                <a href={`#/admin/${product.id}`} aria-label={`Edit ${product.name}`}>
                  Edit
                </a>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
