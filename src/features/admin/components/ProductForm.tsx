import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { ProductPhoto } from '@/features/catalog/components/ProductPhoto'
import { categories, categoryLabels, type Category, type Product } from '@/features/catalog/types'
import { nprToPaisa, paisaToNpr } from '@/lib/money'
import { checkPhoto, photoTypes, saveProduct, uploadPhoto, type ProductChanges } from '../data/adminProducts'

type ProductFormProps = {
  /** Leave out to add a new bag. */
  product?: Product
  onSaved: () => void
}

type Errors = Partial<Record<'name' | 'price' | 'stock' | 'photo' | 'form', string>>

export function ProductForm({ product, onSaved }: ProductFormProps) {
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (name: string) => String(form.get(name) ?? '').trim()
    const name = text('name')
    const pricePaisa = nprToPaisa(text('price'))
    const stock = /^\d{1,6}$/.test(text('stock')) ? Number(text('stock')) : null
    const file = form.get('photo')
    const photo = file instanceof File && file.size > 0 ? file : null

    const found: Errors = {}
    if (!name) found.name = 'Enter a name.'
    if (!pricePaisa) found.price = 'Enter a price above 0, such as 1500 or 1500.50.'
    if (stock === null) found.stock = 'Enter a whole number, 0 or more.'
    const photoProblem = photo && checkPhoto(photo)
    if (photoProblem) found.photo = photoProblem
    setErrors(found)
    if (!pricePaisa || stock === null || Object.keys(found).length > 0) return

    const changes: ProductChanges = {
      name,
      description: text('description'),
      material: text('material'),
      category: text('category') as Category,
      price_paisa: pricePaisa,
      active: form.get('active') === 'on',
    }
    // Send stock only when it was edited, so a sale made meanwhile is not undone.
    if (stock !== product?.stock) changes.stock = stock

    setBusy(true)
    try {
      if (photo) changes.image_path = await uploadPhoto(photo)
      await saveProduct(product?.id ?? null, changes)
      onSaved()
    } catch {
      setErrors({ form: 'We could not save this bag. Check your connection and that you are signed in as the owner.' })
      setBusy(false)
    }
  }

  const describe = (name: keyof Errors) =>
    errors[name] ? { 'aria-invalid': true, 'aria-describedby': `${name}-error` } : {}
  const errorText = (name: keyof Errors) =>
    errors[name] && (
      <p id={`${name}-error`} role="alert" className="text-destructive">
        {errors[name]}
      </p>
    )

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" maxLength={100} defaultValue={product?.name} {...describe('name')} />
        {errorText('name')}
      </div>
      <div className="flex flex-col gap-1">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" maxLength={1000} defaultValue={product?.description} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <Label htmlFor="price">Price in NPR</Label>
          <Input
            id="price"
            name="price"
            inputMode="decimal"
            defaultValue={product && paisaToNpr(product.price_paisa)}
            {...describe('price')}
          />
          {errorText('price')}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="stock">Bags in stock</Label>
          <Input id="stock" name="stock" inputMode="numeric" defaultValue={product?.stock} {...describe('stock')} />
          {errorText('stock')}
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="category">Category</Label>
          <NativeSelect id="category" name="category" defaultValue={product?.category}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {categoryLabels[category]}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="material">Material</Label>
          <Input id="material" name="material" maxLength={100} defaultValue={product?.material} />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="photo">{product?.image_path ? 'New photo' : 'Photo'}</Label>
        {product?.image_path && <ProductPhoto product={product} className="max-w-48 rounded-md border" />}
        <Input id="photo" name="photo" type="file" accept={photoTypes} {...describe('photo')} />
        <p className="text-sm text-muted-foreground">JPG, PNG or WebP, up to 2 MB. Use only photos you may share.</p>
        {errorText('photo')}
      </div>
      <Label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          name="active"
          defaultChecked={product?.active ?? true}
          className="size-6 accent-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        Show this bag in the shop
      </Label>
      {errorText('form')}
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving...' : 'Save bag'}
      </Button>
    </form>
  )
}
