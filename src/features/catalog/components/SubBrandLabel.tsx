import { cn } from '@/lib/utils'
import { subBrandName, subBrands } from '../data/subBrands'
import type { Category } from '../types'

/** The sub-brand's colour and full name. */
export function SubBrandLabel({ category }: { category: Category }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span aria-hidden="true" className={cn('size-3 shrink-0 rounded-full', subBrands[category].fill)} />
      {subBrandName(category)}
    </span>
  )
}
