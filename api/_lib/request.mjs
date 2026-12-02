// Client-address helpers shared by the public write endpoints.
//
// Only a salted hash of the address is ever stored. The raw IP must never be
// logged or persisted; callers pass it straight into `hashIp`.

import { createHash } from 'node:crypto'

/**
 * Salted hash of the client address. The salt comes from the environment so
 * the stored hash is useless if a table leaks.
 */
export function hashIp(ip, salt) {
  return createHash('sha256').update(`${salt}\u0000${ip}`).digest('hex')
}

/**
 * First `x-forwarded-for` entry, else the socket address, else `unknown`.
 * Vercel always sets the header; the dev server falls back to the socket.
 */
export function clientIp(forwardedFor, fallback = '') {
  const header = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor
  const first = typeof header === 'string' ? header.split(',')[0].trim() : ''
  if (first) return first
  const socket = typeof fallback === 'string' ? fallback.trim() : ''
  return socket || 'unknown'
}
