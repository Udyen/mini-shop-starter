/** Shows a rating as stars with the number beside them. */
export function Stars({ rating }: { rating: number }) {
  const filled = Math.round(rating)
  return (
    <p>
      <span aria-hidden="true" className="text-primary">
        {'★'.repeat(filled)}
        {'☆'.repeat(5 - filled)}
      </span>{' '}
      {Number.isInteger(rating) ? rating : rating.toFixed(1)} out of 5
    </p>
  )
}
