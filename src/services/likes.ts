// Public like counter. The browser keeps a random visitor id; the API stores
// the shared count and a salted IP hash, never the raw address.
import { getVisitorId } from './visitor'

export type LikeState = {
  count: number
  liked: boolean
}

async function readError(response: Response) {
  try {
    const payload = (await response.json()) as { error?: unknown }
    if (typeof payload.error === 'string') return payload.error
  } catch {
    // Non-JSON error body: fall back to the status message.
  }
  return `Likes are unavailable right now (${response.status}).`
}

async function readState(response: Response): Promise<LikeState> {
  if (!response.ok) throw new Error(await readError(response))
  const payload = (await response.json()) as {
    count?: unknown
    liked?: unknown
  }
  if (typeof payload.count !== 'number' || typeof payload.liked !== 'boolean') {
    throw new Error('The likes response was invalid.')
  }
  return { count: payload.count, liked: payload.liked }
}

export async function getLikes(): Promise<LikeState> {
  const visitor = encodeURIComponent(getVisitorId())
  const response = await fetch(`/api/likes?visitor=${visitor}`, {
    headers: { Accept: 'application/json' },
  })
  return readState(response)
}

export async function setLiked(liked: boolean): Promise<LikeState> {
  const response = await fetch('/api/likes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      visitorId: getVisitorId(),
      action: liked ? 'like' : 'unlike',
    }),
  })
  return readState(response)
}
