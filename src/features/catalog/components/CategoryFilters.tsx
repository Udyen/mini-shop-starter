import { Button } from '@/components/ui/button'
import { categories, type Category } from '../types'

const labels: Record<Category, string> = {
  school: 'School',
  work: 'Work',
  party: 'Party',
  casual: 'Casual',
}

export function CategoryFilters({ selected }: { selected: Category | null }) {
  const options = [
    { label: 'All', href: '#/', active: selected === null },
    ...categories.map((category) => ({
      label: labels[category],
      href: `#/category/${category}`,
      active: selected === category,
    })),
  ]

  return (
    <nav aria-label="Bag categories">
      <ul className="flex flex-wrap gap-2">
        {options.map(({ label, href, active }) => (
          <li key={label}>
            <Button asChild variant={active ? 'default' : 'outline'}>
              <a href={href} aria-current={active ? 'true' : undefined}>
                {label}
              </a>
            </Button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
