// The browser's random visitor id, shared by the public counters.
const VISITOR_KEY = 'ordacy-visitor-id'
const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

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
