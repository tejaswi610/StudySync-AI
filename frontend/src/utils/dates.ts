/** yyyy-mm-dd in the browser's own time zone (toISOString would use UTC). */
export function toDateInput(value: Date | string = new Date()) {
  const d = new Date(value)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** For the backend's date-only fields: no time zone shifting. */
export const formatDay = (day: string) => new Date(`${day}T00:00:00`).toLocaleDateString()
