import { Button } from '@/components/ui/button'

type QuantityStepperProps = {
  value: number
  max: number
  onChange: (next: number) => void
  /** Names the bag for screen readers. */
  label: string
}

export function QuantityStepper({ value, max, onChange, label }: QuantityStepperProps) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="flex items-center gap-2">
      <Button variant="outline" aria-label={`One less ${label}`} disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <span aria-hidden="true">−</span>
      </Button>
      <span aria-live="polite" className="min-w-8 text-center font-medium">
        {value}
      </span>
      <Button variant="outline" aria-label={`One more ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
        <span aria-hidden="true">+</span>
      </Button>
    </div>
  )
}
