// Public view counter. The server keeps one row per visitor session and a
// salted IP hash, never the raw address.
import { getVisitorId } from './visitor'

async function postView(): Promise<number> {
  const response = await fetch('/api/views', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ visitorId: getVisitorId() }),
  })
  if (!response.ok) {
    throw new Error(`Views are unavailable right now (${response.status}).`)
  }
  const payload = (await response.json()) as { count?: unknown }
  if (typeof payload.count !== 'number') {
    throw new Error('The views response was invalid.')
  }
  return payload.count
}

let pending: Promise<number> | null = null

/**
 * Records this page load once and returns the shared total. The layout and the
 * hero both call it, so one request per page load is sent.
 */
export function recordView(): Promise<number> {
  if (!pending) {
    pending = postView().catch((error) => {
      pending = null
      throw error
    })
  }
  return pending
}
