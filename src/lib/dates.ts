const dateAndTime = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

/** For example, "31 Dec 2026, 14:05" in the buyer's own time zone. */
export function formatDate(value: string | number) {
  return dateAndTime.format(new Date(value))
}
