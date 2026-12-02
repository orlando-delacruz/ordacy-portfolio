// Public like counter. The browser keeps a random visitor id; the API stores
// the shared count and a salted IP hash, never the raw address.
const VISITOR_KEY = 'ordacy-visitor-id'
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export type LikeState = {
  count: number
  liked: boolean
}

function randomVisitorId() {
  const webCrypto =
    typeof globalThis.crypto !== 'undefined' ? globalThis.crypto : undefined
  if (typeof webCrypto?.randomUUID === 'function') {
    return webCrypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (typeof webCrypto?.getRandomValues === 'function') {
    webCrypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0'))
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10).join(''),
  ].join('-')
}

/** The persistent visitor id, creating one when missing or malformed. */
export function getVisitorId(): string {
  try {
    const stored = localStorage.getItem(VISITOR_KEY)
    if (stored && UUID_PATTERN.test(stored)) return stored
  } catch {
    // Storage unavailable: use an in-memory id for this page.
  }
  const id = randomVisitorId()
  try {
    localStorage.setItem(VISITOR_KEY, id)
  } catch {
    // Keep the generated id only for this visit.
  }
  return id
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
