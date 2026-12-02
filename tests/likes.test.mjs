import assert from 'node:assert/strict'
import test from 'node:test'
import {
  LIKE_LIMIT,
  LIKE_WINDOW_MS,
  isLikeAction,
  isVisitorId,
  newLikeAllowed,
  nextLiked,
} from '../api/_lib/likes.mjs'

const VISITOR = '123e4567-e89b-42d3-a456-426614174000'
const NOW = new Date('2026-12-02T12:00:00.000Z')

const at = (offsetMs) => new Date(NOW.getTime() + offsetMs).toISOString()

test('visitor ids are strict UUID v4 values', () => {
  assert.equal(isVisitorId(VISITOR), true)
  assert.equal(isVisitorId(VISITOR.toUpperCase()), true)
  assert.equal(
    isVisitorId('123e4567-e89b-12d3-a456-426614174000'),
    false,
    'older UUID versions are rejected',
  )
  assert.equal(isVisitorId('not-a-uuid'), false)
  assert.equal(isVisitorId(''), false)
  assert.equal(isVisitorId(null), false)
  assert.equal(isVisitorId(123), false)
})

test('only like and unlike actions are accepted', () => {
  assert.equal(isLikeAction('like'), true)
  assert.equal(isLikeAction('unlike'), true)
  assert.equal(isLikeAction('toggle'), false)
  assert.equal(isLikeAction(''), false)
  assert.equal(isLikeAction(null), false)
})

test('the action maps to the stored liked flag', () => {
  assert.equal(nextLiked('like'), true)
  assert.equal(nextLiked('unlike'), false)
})

test('new likes are limited per window and later expire', () => {
  const recent = Array.from({ length: LIKE_LIMIT - 1 }, () => at(-1000))
  assert.equal(newLikeAllowed(recent, NOW), true)

  const atLimit = Array.from({ length: LIKE_LIMIT }, () => at(-1000))
  assert.equal(newLikeAllowed(atLimit, NOW), false)

  const older = Array.from({ length: LIKE_LIMIT }, () =>
    at(-LIKE_WINDOW_MS - 1),
  )
  assert.equal(newLikeAllowed(older, NOW), true)

  const mixed = [...older, ...atLimit.slice(0, 1)]
  assert.equal(newLikeAllowed(mixed, NOW), true)
})

test('invalid or missing timestamps never block a like', () => {
  assert.equal(newLikeAllowed([], NOW), true)
  assert.equal(newLikeAllowed(['not-a-date', null, 42], NOW), true)
  assert.equal(newLikeAllowed(undefined, NOW), false)
})
