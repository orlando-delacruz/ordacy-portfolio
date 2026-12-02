// Pure rules for the public testimonial form (`POST /api/testimonials`).
//
// A submission is always pending and unpublished; the admin review is the only
// path to approval. The server owns the id, initials, status, order, and
// timestamps, so a crafted body cannot publish itself.

const LIMITS = {
  name: [2, 120],
  role: [2, 120],
  company: [2, 120],
  quote: [20, 1000],
}

const asText = (value) => (typeof value === 'string' ? value.trim() : '')

const lengthError = (label, [min, max]) =>
  `${label} must be between ${min} and ${max} characters.`

export const initialsOf = (name) => {
  const words = asText(name).split(/\s+/).filter(Boolean)
  return (
    words
      .slice(0, 2)
      .map((word) => Array.from(word)[0] ?? '')
      .join('')
      .toUpperCase() || '?'
  )
}

/** Returns `{ ok: true, value }` or `{ ok: false, errors }`. */
export function validateFeedback(payload) {
  const errors = {}
  const value = {}

  for (const [field, limit] of Object.entries(LIMITS)) {
    const text = asText(payload?.[field])
    if (text.length < limit[0] || text.length > limit[1]) {
      errors[field] = lengthError(
        field === 'quote' ? 'Your feedback' : field[0].toUpperCase() + field.slice(1),
        limit,
      )
    }
    value[field] = text
  }

  const rating = payload?.rating
  if (rating === null || rating === undefined || rating === '') {
    value.rating = null
  } else if (
    typeof rating === 'number' &&
    Number.isInteger(rating) &&
    rating >= 1 &&
    rating <= 5
  ) {
    value.rating = rating
  } else {
    errors.rating = 'Choose a rating from 1 to 5, or leave it empty.'
  }

  if (payload?.consent !== true) {
    errors.consent = 'Please give permission to publish your feedback.'
  }
  value.consent = true

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value }
}

export function buildFeedbackRecord({ values, id, displayOrder, now }) {
  return {
    id,
    quote: values.quote,
    name: values.name,
    role: values.role,
    company: values.company,
    rating: values.rating,
    initials: initialsOf(values.name),
    consent: true,
    status: 'pending',
    isPublished: false,
    displayOrder,
    createdAt: now,
  }
}
