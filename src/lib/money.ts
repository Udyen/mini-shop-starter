const twoDecimals = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Turns whole paisa into a price. For example, 80000 becomes "NPR 800.00". */
export function formatPaisa(paisa: number) {
  return `NPR ${twoDecimals.format(paisa / 100)}`
}

/** Turns a typed price such as "1500" or "1500.50" into whole paisa. Returns null if it is not a price. */
export function nprToPaisa(text: string): number | null {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(text.replaceAll(',', ''))
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}

/** Turns paisa into text for a price box, such as "1500.00". */
export function paisaToNpr(paisa: number) {
  return (paisa / 100).toFixed(2)
}
