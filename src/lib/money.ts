const twoDecimals = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Turns whole paisa into a price. For example, 80000 becomes "NPR 800.00". */
export function formatPaisa(paisa: number) {
  return `NPR ${twoDecimals.format(paisa / 100)}`
}
