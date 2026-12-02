// Pure rules for the public likes endpoint.
//
// Visitors are identified by a random UUID kept in their browser. The server
// stores a salted hash of the IP only to bound how many new visitors one
// network can add in a window; the raw address is never persisted.

export const LIKE_LIMIT = 12
export const LIKE_WINDOW_MS = 15 * 60 * 1000

const VISITOR_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export const isVisitorId = (value) =>
  typeof value === 'string' && VISITOR_ID_PATTERN.test(value)

export const isLikeAction = (value) => value === 'like' || value === 'unlike'

export const nextLiked = (action) => action === 'like'

/**
 * True when this IP may add another new visitor row. Toggles on an existing
 * visitor bypass this check. Future timestamps count as recent.
 */
export function newLikeAllowed(
  createdAts,
  now,
  { limit = LIKE_LIMIT, windowMs = LIKE_WINDOW_MS } = {},
) {
  if (!Array.isArray(createdAts)) return false
  const start = now.getTime() - windowMs
  const recent = createdAts.filter((value) => {
    const time = typeof value === 'string' ? Date.parse(value) : Number.NaN
    return Number.isFinite(time) && time >= start
  })
  return recent.length < limit
}
