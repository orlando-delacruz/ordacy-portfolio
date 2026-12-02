// POST /api/upload?folder=<name> — authenticated media upload.
//
// GET /api/upload proves the media bucket is reachable (Settings uses it).
// DELETE /api/upload?key=media/… removes one object; admin saves delete
// replaced files themselves through the same Storage helpers.
//
// Every request passes requireAdmin: the owner allowlist, the pinned verified
// TOTP factor, and AAL2. Only then is the service-role key used. The body is
// raw binary (`application/octet-stream`) so no multipart parser is needed;
// `Content-Type` names the file type and magic bytes must agree with it.
import { requireAdmin } from './_lib/auth.mjs'
import { readBinaryBody, sendEmpty, sendJson } from './_lib/http.mjs'
import {
  deleteObject,
  ensureBucket,
  getBucket,
  uploadObject,
} from './_lib/storage.mjs'
import {
  MEDIA_BUCKET,
  MAX_FILE_BYTES,
  buildObjectKey,
  isMediaFolder,
  isMediaKey,
  publicMediaUrl,
  sniffFileType,
  validateUpload,
} from './_lib/upload.mjs'

function config() {
  const url = process.env.SUPABASE_URL?.trim()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!url || !serviceRoleKey) {
    throw new Error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set')
  }
  return { url: url.replace(/\/+$/, ''), serviceRoleKey }
}

export default async function handler(req, res) {
  try {
    const authenticated = await requireAdmin(req, res)
    if (!authenticated) return

    const { url, serviceRoleKey } = config()
    const requestUrl = new URL(req.url ?? '/', 'http://localhost')

    if (req.method === 'GET') {
      const bucket = await getBucket(url, serviceRoleKey, MEDIA_BUCKET)
      sendJson(res, 200, { ok: bucket !== null, bucket: MEDIA_BUCKET })
      return
    }

    if (req.method === 'DELETE') {
      const key = requestUrl.searchParams.get('key') ?? ''
      if (!isMediaKey(key)) {
        sendJson(res, 400, { error: 'invalid media key' })
        return
      }
      await deleteObject(url, serviceRoleKey, MEDIA_BUCKET, key)
      sendEmpty(res, 204)
      return
    }

    if (req.method !== 'POST') {
      res.setHeader('Allow', 'GET, POST, DELETE')
      sendJson(res, 405, { error: 'method not allowed' })
      return
    }

    const folder = requestUrl.searchParams.get('folder') ?? ''
    if (!isMediaFolder(folder)) {
      sendJson(res, 400, { error: 'unknown upload folder' })
      return
    }

    const contentType = String(req.headers?.['content-type'] ?? '')
      .split(';')[0]
      .trim()
      .toLowerCase()
    const declared = Number(req.headers?.['content-length'] ?? 0)
    if (declared > MAX_FILE_BYTES) {
      sendJson(res, 413, { error: 'file is too large (4 MB maximum)' })
      return
    }

    const body = await readBinaryBody(req, MAX_FILE_BYTES)
    const decision = validateUpload(folder, contentType, body.length)
    if (!decision.ok) {
      sendJson(res, decision.status, { error: decision.error })
      return
    }
    if (sniffFileType(body) !== contentType) {
      sendJson(res, 415, { error: 'file content does not match its type' })
      return
    }

    await ensureBucket(url, serviceRoleKey, MEDIA_BUCKET, { public: true })
    const key = buildObjectKey(folder, decision.extension)
    await uploadObject(url, serviceRoleKey, MEDIA_BUCKET, key, body, contentType)
    sendJson(res, 201, { url: publicMediaUrl(url, key), key })
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === 'request body too large'
    ) {
      sendJson(res, 413, { error: 'file is too large (4 MB maximum)' })
      return
    }
    console.error('upload API failed:', error)
    if (!res.headersSent) sendJson(res, 500, { error: 'upload failed' })
  }
}
