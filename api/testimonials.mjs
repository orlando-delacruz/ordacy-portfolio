// POST /api/testimonials — public testimonial submission.
//
// The row is always created pending and unpublished. The admin reviews it in
// the CMS, edits/translates the quote, and only then approves and publishes.
// Spam protection: a hidden `website` field (201 without writing) plus a
// salted IP throttle of three submissions per 15 minutes. Raw IPs are never
// stored or logged.
import { randomUUID } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'
import { buildFeedbackRecord, validateFeedback } from './_lib/feedback.mjs'
import { readJsonBody, sendJson } from './_lib/http.mjs'
import { throttleDecision } from './_lib/inquiries.mjs'
import { toTestimonialRow } from './_lib/map.mjs'
import { clientIp, hashIp } from './_lib/request.mjs'
import { isPlainObject } from './_lib/rules.mjs'

const THROTTLE_TABLE = 'feedback_throttle'
const THROTTLE_LIMIT = 3
const THROTTLE_WINDOW_MS = 15 * 60 * 1000
const UNAVAILABLE = 'Feedback is unavailable right now.'
const TOO_MANY = 'Too many submissions from this network. Try again later.'

function readConfig() {
  const url = process.env.SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const ipSalt = process.env.FEEDBACK_IP_SALT?.trim()
  if (!url || !serviceRoleKey || !ipSalt) return null
  return { url, serviceRoleKey, ipSalt }
}

function serviceClient(url, serviceRoleKey) {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

// Read, decide, write. Two simultaneous requests can undercount by one; that
// is acceptable for public-form spam control.
async function consumeThrottle(supabase, ipHash, now) {
  const { data, error } = await supabase
    .from(THROTTLE_TABLE)
    .select('window_start, request_count')
    .eq('ip_hash', ipHash)
    .maybeSingle()
  if (error) throw new Error(`reading ${THROTTLE_TABLE}: ${error.message}`)

  const decision = throttleDecision(data, now, {
    limit: THROTTLE_LIMIT,
    windowMs: THROTTLE_WINDOW_MS,
  })
  if (!decision.allowed) return decision

  const { error: writeError } = await supabase
    .from(THROTTLE_TABLE)
    .upsert(
      {
        ip_hash: ipHash,
        window_start: decision.windowStart,
        request_count: decision.count,
      },
      { onConflict: 'ip_hash' },
    )
  if (writeError) {
    // Fail closed: without a working throttle, do not add a row.
    throw new Error(`writing ${THROTTLE_TABLE}: ${writeError.message}`)
  }
  return decision
}

async function nextDisplayOrder(supabase) {
  const { data, error } = await supabase
    .from('testimonials')
    .select('display_order')
    .order('display_order', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`reading testimonials: ${error.message}`)
  return (data?.display_order ?? 0) + 1
}

export default async function handler(req, res) {
  const config = readConfig()
  if (!config) {
    sendJson(res, 503, { error: UNAVAILABLE })
    return
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    sendJson(res, 405, { error: 'Method not allowed.' })
    return
  }

  const supabase = serviceClient(config.url, config.serviceRoleKey)

  try {
    let body
    try {
      body = await readJsonBody(req)
    } catch {
      sendJson(res, 400, { error: 'The request body is invalid.' })
      return
    }
    if (!isPlainObject(body)) {
      sendJson(res, 400, { error: 'A JSON object is required.' })
      return
    }

    // Bots fill the hidden field: pretend success and write nothing.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      sendJson(res, 201, { ok: true })
      return
    }

    const validated = validateFeedback(body)
    if (!validated.ok) {
      sendJson(res, 400, {
        error: 'Check the highlighted fields.',
        errors: validated.errors,
      })
      return
    }

    const now = new Date()
    const ip = clientIp(
      req.headers?.['x-forwarded-for'],
      req.socket?.remoteAddress,
    )
    const throttle = await consumeThrottle(
      supabase,
      hashIp(ip, config.ipSalt),
      now,
    )
    if (!throttle.allowed) {
      res.setHeader('Retry-After', '900')
      sendJson(res, 429, { error: TOO_MANY })
      return
    }

    const record = buildFeedbackRecord({
      values: validated.value,
      id: `testimonial-${randomUUID()}`,
      displayOrder: await nextDisplayOrder(supabase),
      now: now.toISOString(),
    })

    const { error } = await supabase
      .from('testimonials')
      .insert(toTestimonialRow(record))
    if (error) throw new Error(`saving feedback: ${error.message}`)

    sendJson(res, 201, { ok: true })
  } catch (error) {
    console.error('feedback API failed:', error)
    if (!res.headersSent) sendJson(res, 500, { error: UNAVAILABLE })
  }
}
