// Public testimonial submission. The API always creates a pending,
// unpublished row; the admin approves it after review.
export type FeedbackInput = {
  name: string
  role: string
  company: string
  quote: string
  rating: number | null
  consent: boolean
}

export type FeedbackField =
  | 'name'
  | 'role'
  | 'company'
  | 'quote'
  | 'rating'
  | 'consent'

export type FeedbackErrors = Partial<Record<FeedbackField, string>>

export type FeedbackResult =
  | { ok: true }
  | { ok: false; message: string; errors: FeedbackErrors }

export async function submitTestimonial(
  input: FeedbackInput,
): Promise<FeedbackResult> {
  try {
    const response = await fetch('/api/testimonials', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(input),
    })
    if (response.ok) return { ok: true }

    let payload: { error?: unknown; errors?: unknown } = {}
    try {
      payload = (await response.json()) as {
        error?: unknown
        errors?: unknown
      }
    } catch {
      // Non-JSON error body: fall back to the status message.
    }
    const errors =
      payload.errors && typeof payload.errors === 'object'
        ? (payload.errors as FeedbackErrors)
        : {}
    return {
      ok: false,
      message:
        typeof payload.error === 'string'
          ? payload.error
          : 'Could not send your feedback. Try again.',
      errors,
    }
  } catch {
    return {
      ok: false,
      message: 'Could not send your feedback. Check your connection and try again.',
      errors: {},
    }
  }
}
