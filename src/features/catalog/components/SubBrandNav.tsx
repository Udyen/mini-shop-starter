import { cn } from '@/lib/utils'
import { subBrands } from '../data/subBrands'
import type { Category } from '../types'

type SubBrandNavProps = {
  /** Only sub-brands that have a bag. */
  available: Category[]
  current: Category | null
}

/** A second row in the header. Phones use the tiles on the home page instead. */
export function SubBrandNav({ available, current }: SubBrandNavProps) {
  if (available.length === 0) return null
  return (
    <nav aria-label="Sub-brands" className="hidden border-t md:block">
      <ul className="mx-auto flex max-w-7xl gap-8 px-8">
        {available.map((category) => (
          <li key={category}>
            <a
              href={`#/category/${category}`}
              aria-current={category === current ? 'page' : undefined}
              className="inline-flex min-h-12 items-center gap-2 border-b-2 border-transparent font-semibold outline-none hover:border-border focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:border-foreground"
            >
              <span aria-hidden="true" className={cn('size-3 rounded-full', subBrands[category].fill)} />
              {subBrands[category].name}
              <span className="font-normal text-muted-foreground">{subBrands[category].meaning}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
