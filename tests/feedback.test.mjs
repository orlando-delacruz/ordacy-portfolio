import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildFeedbackRecord,
  initialsOf,
  validateFeedback,
} from '../api/_lib/feedback.mjs'

const VALID = {
  name: 'Maria Santos',
  role: 'Operations Manager',
  company: 'Acme Trading',
  quote: 'Working with Ordacy was clear, fast, and easy to follow.',
  rating: 5,
  consent: true,
}

test('a complete feedback payload is accepted and trimmed', () => {
  const result = validateFeedback({
    ...VALID,
    name: '  Maria Santos  ',
    quote: '  Working with Ordacy was clear, fast, and easy to follow.  ',
  })
  assert.equal(result.ok, true)
  assert.equal(result.value.name, 'Maria Santos')
  assert.equal(result.value.quote, 'Working with Ordacy was clear, fast, and easy to follow.')
  assert.equal(result.value.rating, 5)
  assert.equal(result.value.consent, true)
})

test('missing, short, or oversized fields return field errors', () => {
  const short = validateFeedback({
    ...VALID,
    name: 'M',
    role: '',
    company: '',
    quote: 'Too short',
  })
  assert.equal(short.ok, false)
  assert.ok(short.errors.name)
  assert.ok(short.errors.role)
  assert.ok(short.errors.company)
  assert.ok(short.errors.quote)

  const long = validateFeedback({
    ...VALID,
    quote: 'x'.repeat(1001),
  })
  assert.equal(long.ok, false)
  assert.ok(long.errors.quote)
})

test('rating and consent are validated separately', () => {
  const noRating = validateFeedback({ ...VALID, rating: null })
  assert.equal(noRating.ok, true)
  assert.equal(noRating.value.rating, null)

  const badRating = validateFeedback({ ...VALID, rating: 6 })
  assert.equal(badRating.ok, false)
  assert.ok(badRating.errors.rating)

  const stringRating = validateFeedback({ ...VALID, rating: '5' })
  assert.equal(stringRating.ok, false)
  assert.ok(stringRating.errors.rating)

  const noConsent = validateFeedback({ ...VALID, consent: false })
  assert.equal(noConsent.ok, false)
  assert.ok(noConsent.errors.consent)
})

test('initials handle normal and non-Latin names', () => {
  assert.equal(initialsOf('Maria Santos'), 'MS')
  assert.equal(initialsOf('maria'), 'M')
  assert.equal(initialsOf('José Rizal'), 'JR')
  assert.equal(initialsOf('李 明'), '李明')
  assert.equal(initialsOf('   '), '?')
})

test('the server owns the pending, unpublished record shape', () => {
  const values = validateFeedback(VALID).value
  const record = buildFeedbackRecord({
    values,
    id: 'testimonial-123e4567-e89b-42d3-a456-426614174000',
    displayOrder: 4,
    now: '2026-12-02T00:00:00.000Z',
  })
  assert.equal(record.status, 'pending')
  assert.equal(record.isPublished, false)
  assert.equal(record.consent, true)
  assert.equal(record.initials, 'MS')
  assert.equal(record.displayOrder, 4)
  assert.equal(record.createdAt, '2026-12-02T00:00:00.000Z')
})
