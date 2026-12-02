// POST /api/views { visitorId } — count one view per visitor per 30 minutes.
//
// Public by design: no session, no cookies. The endpoint stores one row per
// visitor session in the service-role-only `views` table and a salted hash of
// the IP to bound how fast new visitors can appear from one network. Raw
// addresses are never stored or logged.
import { createClient } from '@supabase/supabase-js'
import { readJsonBody, sendJson } from './_lib/http.mjs'
import { clientIp, hashIp } from './_lib/request.mjs'
import { isVisitorId } from './_lib/likes.mjs'
import { newViewAllowed, viewBucket, VIEW_WINDOW_MS } from './_lib/views.mjs'

const TABLE = 'views'
const UNAVAILABLE = 'Views are unavailable right now.'

function readConfig() {
  const url = process.env.SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const ipSalt = process.env.VIEWS_IP_SALT?.trim()
  if (!url || !serviceRoleKey || !ipSalt) return null
  return { url, serviceRoleKey, ipSalt }
}

function serviceClient(url, serviceRoleKey) {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

async function countViews(supabase) {
  const { count, error } = await supabase
    .from(TABLE)
    .select('*', { count: 'exact', head: true })
  if (error) throw new Error(`counting views: ${error.message}`)
  return count ?? 0
}

async function visitorSeen(supabase, visitorId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('visitor_id')
    .eq('visitor_id', visitorId)
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`checking a view: ${error.message}`)
  return data !== null
}

async function recentVisitorRows(supabase, ipHash, now) {
  const since = new Date(now.getTime() - VIEW_WINDOW_MS).toISOString()
  const { data, error } = await supabase
    .from(TABLE)
    .select('created_at')
    .eq('ip_hash', ipHash)
    .gte('created_at', since)
  if (error) throw new Error(`reading view throttle: ${error.message}`)
  return (data ?? []).map((row) => row.created_at)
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
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      sendJson(res, 400, { error: 'A JSON object is required.' })
      return
    }

    const visitorId = body.visitorId
    if (!isVisitorId(visitorId)) {
      sendJson(res, 400, { error: 'The visitor id is invalid.' })
      return
    }

    const now = new Date()
    const ip = clientIp(
      req.headers?.['x-forwarded-for'],
      req.socket?.remoteAddress,
    )
    const ipHash = hashIp(ip, config.ipSalt)

    if (!(await visitorSeen(supabase, visitorId))) {
      const recent = await recentVisitorRows(supabase, ipHash, now)
      if (!newViewAllowed(recent, now)) {
        // Throttled: count nothing, but keep the public counter working.
        sendJson(res, 200, { count: await countViews(supabase) })
        return
      }
    }

    // One row per visitor per bucket; the composite key makes retries no-ops.
    const { error } = await supabase.from(TABLE).upsert(
      {
        visitor_id: visitorId,
        bucket_start: viewBucket(now).toISOString(),
        ip_hash: ipHash,
      },
      { onConflict: 'visitor_id,bucket_start', ignoreDuplicates: true },
    )
    if (error) throw new Error(`saving a view: ${error.message}`)

    sendJson(res, 200, { count: await countViews(supabase) })
  } catch (error) {
    console.error('views API failed:', error)
    if (!res.headersSent) sendJson(res, 500, { error: UNAVAILABLE })
  }
}
