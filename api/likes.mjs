// GET /api/likes?visitor=<uuid> — shared count + whether this visitor liked.
// POST /api/likes { visitorId, action: "like" | "unlike" } — toggle and count.
//
// Public by design: no session, no cookies. The endpoint stores one row per
// random browser visitor in the service-role-only `likes` table and a salted
// hash of the IP to bound new visitors per network. Raw addresses are never
// stored or logged.
import { createClient } from '@supabase/supabase-js'
import { readJsonBody, sendJson } from './_lib/http.mjs'
import { clientIp, hashIp } from './_lib/request.mjs'
import {
  LIKE_WINDOW_MS,
  isLikeAction,
  isVisitorId,
  newLikeAllowed,
  nextLiked,
} from './_lib/likes.mjs'

const TABLE = 'likes'
const UNAVAILABLE = 'Likes are unavailable right now.'
const TOO_MANY = 'Too many likes from this network. Try again later.'

function readConfig() {
  const url = process.env.SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  const ipSalt = process.env.LIKES_IP_SALT?.trim()
  if (!url || !serviceRoleKey || !ipSalt) return null
  return { url, serviceRoleKey, ipSalt }
}

function serviceClient(url, serviceRoleKey) {
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

async function countLikes(supabase) {
  const { count, error } = await supabase
    .from(TABLE)
    .select('*', { count: 'exact', head: true })
    .eq('liked', true)
  if (error) throw new Error(`counting likes: ${error.message}`)
  return count ?? 0
}

async function likedBy(supabase, visitorId) {
  if (!visitorId) return false
  const { data, error } = await supabase
    .from(TABLE)
    .select('liked')
    .eq('visitor_id', visitorId)
    .maybeSingle()
  if (error) throw new Error(`reading a like: ${error.message}`)
  return data?.liked === true
}

async function visitorExists(supabase, visitorId) {
  const { data, error } = await supabase
    .from(TABLE)
    .select('visitor_id')
    .eq('visitor_id', visitorId)
    .maybeSingle()
  if (error) throw new Error(`checking a like: ${error.message}`)
  return data !== null
}

async function recentVisitorRows(supabase, ipHash, now) {
  const since = new Date(now.getTime() - LIKE_WINDOW_MS).toISOString()
  const { data, error } = await supabase
    .from(TABLE)
    .select('created_at')
    .eq('ip_hash', ipHash)
    .gte('created_at', since)
  if (error) throw new Error(`reading like throttle: ${error.message}`)
  return (data ?? []).map((row) => row.created_at)
}

export default async function handler(req, res) {
  const config = readConfig()
  if (!config) {
    sendJson(res, 503, { error: UNAVAILABLE })
    return
  }

  const supabase = serviceClient(config.url, config.serviceRoleKey)
  const requestUrl = new URL(req.url ?? '/', 'http://localhost')

  try {
    if (req.method === 'GET') {
      const visitor = requestUrl.searchParams.get('visitor')
      if (visitor && !isVisitorId(visitor)) {
        sendJson(res, 400, { error: 'The visitor id is invalid.' })
        return
      }
      const [count, liked] = await Promise.all([
        countLikes(supabase),
        likedBy(supabase, visitor),
      ])
      sendJson(res, 200, { count, liked })
      return
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST')
      sendJson(res, 405, { error: 'Method not allowed.' })
      return
    }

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
    const action = body.action
    if (!isVisitorId(visitorId)) {
      sendJson(res, 400, { error: 'The visitor id is invalid.' })
      return
    }
    if (!isLikeAction(action)) {
      sendJson(res, 400, { error: 'The like action is invalid.' })
      return
    }

    const ip = clientIp(
      req.headers?.['x-forwarded-for'],
      req.socket?.remoteAddress,
    )
    const ipHash = hashIp(ip, config.ipSalt)

    if (!(await visitorExists(supabase, visitorId))) {
      const now = new Date()
      const recent = await recentVisitorRows(supabase, ipHash, now)
      if (!newLikeAllowed(recent, now)) {
        res.setHeader('Retry-After', '900')
        sendJson(res, 429, { error: TOO_MANY })
        return
      }
    }

    const liked = nextLiked(action)
    const { error } = await supabase.from(TABLE).upsert(
      {
        visitor_id: visitorId,
        ip_hash: ipHash,
        liked,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'visitor_id' },
    )
    if (error) throw new Error(`saving a like: ${error.message}`)

    const count = await countLikes(supabase)
    sendJson(res, 200, { count, liked })
  } catch (error) {
    console.error('likes API failed:', error)
    if (!res.headersSent) sendJson(res, 500, { error: UNAVAILABLE })
  }
}
