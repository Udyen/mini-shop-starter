import { subBrands } from '../data/subBrands'
import { categories, type Category, type Product } from '../types'

type CategoryFiltersProps = {
  selected: Category | null
  /** A category with no bags is left out, unless it is the one on screen. */
  products: Product[]
}

export function CategoryFilters({ selected, products }: CategoryFiltersProps) {
  const options = [
    { label: 'All', href: '#/category/all', active: selected === null },
    ...categories
      .filter((category) => category === selected || products.some((product) => product.category === category))
      .map((category) => ({
        label: subBrands[category].name,
        href: `#/category/${category}`,
        active: selected === category,
      })),
  ]

  return (
    <nav aria-label="Bag categories" className="self-start bg-background">
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {options.map(({ label, href, active }) => (
          <li key={label}>
            <a
              href={href}
              aria-current={active ? 'true' : undefined}
              className="inline-flex min-h-11 min-w-11 items-center justify-center border-b-2 border-transparent font-semibold outline-none hover:border-border focus-visible:ring-2 focus-visible:ring-ring aria-[current=true]:border-accent aria-[current=true]:text-accent"
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
