import assert from 'node:assert/strict'
import test from 'node:test'
import {
  VIEW_LIMIT,
  VIEW_SESSION_MS,
  VIEW_WINDOW_MS,
  newViewAllowed,
  viewBucket,
} from '../api/_lib/views.mjs'

const NOW = new Date('2026-12-02T12:07:43.000Z')

const at = (offsetMs) => new Date(NOW.getTime() + offsetMs).toISOString()

test('a view belongs to the start of its 30-minute UTC bucket', () => {
  assert.equal(
    viewBucket(NOW).toISOString(),
    '2026-12-02T12:00:00.000Z',
  )
  assert.equal(
    viewBucket(new Date('2026-12-02T12:29:59.999Z')).toISOString(),
    '2026-12-02T12:00:00.000Z',
  )
  assert.equal(
    viewBucket(new Date('2026-12-02T12:30:00.000Z')).toISOString(),
    '2026-12-02T12:30:00.000Z',
  )
})

test('bucket windows are whole multiples of the session length', () => {
  assert.equal(VIEW_SESSION_MS, 30 * 60 * 1000)
  const bucket = viewBucket(NOW) % VIEW_SESSION_MS
  assert.equal(bucket, 0)
})

test('invalid bucket inputs are rejected', () => {
  assert.throws(() => viewBucket(new Date('nope')), TypeError)
  assert.throws(() => viewBucket(NOW, 0), TypeError)
  assert.throws(() => viewBucket('2026-12-02'), TypeError)
})

test('new views are limited per window and later expire', () => {
  const recent = Array.from({ length: VIEW_LIMIT - 1 }, () => at(-1000))
  assert.equal(newViewAllowed(recent, NOW), true)

  const atLimit = Array.from({ length: VIEW_LIMIT }, () => at(-1000))
  assert.equal(newViewAllowed(atLimit, NOW), false)

  const expired = Array.from({ length: VIEW_LIMIT }, () =>
    at(-VIEW_WINDOW_MS - 1),
  )
  assert.equal(newViewAllowed(expired, NOW), true)
})

test('future timestamps count as recent and non-arrays are denied', () => {
  assert.equal(newViewAllowed([at(60 * 1000)], NOW), true)
  assert.equal(
    newViewAllowed(Array.from({ length: VIEW_LIMIT }, () => at(60 * 1000)), NOW),
    false,
  )
  assert.equal(newViewAllowed(['not-a-date'], NOW), true)
  assert.equal(newViewAllowed(null, NOW), false)
  assert.equal(newViewAllowed(undefined, NOW), false)
})
