// Pure rules for the public view counter.
//
// A view is counted once per visitor per 30-minute bucket. The bucket is
// computed on the server, so the browser cannot choose which window it lands in.

export const VIEW_SESSION_MS = 30 * 60 * 1000
export const VIEW_LIMIT = 12
export const VIEW_WINDOW_MS = 15 * 60 * 1000

/** The UTC bucket a visit belongs to: the start of its 30-minute window. */
export function viewBucket(now, windowMs = VIEW_SESSION_MS) {
  if (
    !(now instanceof Date) ||
    !Number.isFinite(now.getTime()) ||
    windowMs <= 0
  ) {
    throw new TypeError('viewBucket needs a valid date and window')
  }
  return new Date(Math.floor(now.getTime() / windowMs) * windowMs)
}

/**
 * True when this IP may add a new visitor row. Existing visitors bypass this
 * check; it only bounds how fast new visitors can appear from one network.
 * Future timestamps count as recent.
 */
export function newViewAllowed(
  createdAts,
  now,
  { limit = VIEW_LIMIT, windowMs = VIEW_WINDOW_MS } = {},
) {
  if (!Array.isArray(createdAts)) return false
  const start = now.getTime() - windowMs
  const recent = createdAts.filter((value) => {
    const time = typeof value === 'string' ? Date.parse(value) : Number.NaN
    return Number.isFinite(time) && time >= start
  })
  return recent.length < limit
}
