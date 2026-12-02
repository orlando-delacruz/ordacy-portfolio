// Pure media-upload rules for `POST /api/upload`.
//
// Dependency-free so `node --test` can verify folder/MIME/size decisions,
// object keys, and the cleanup diff without a network or environment variables.

import { randomUUID } from 'node:crypto'

export const MEDIA_BUCKET = 'media'
export const MAX_FILE_BYTES = 4 * 1024 * 1024

export const MEDIA_FOLDERS = Object.freeze([
  'gallery',
  'projects',
  'team',
  'seo',
  'resumes',
])

const IMAGE_TYPES = Object.freeze({
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
})

const FOLDER_TYPES = Object.freeze({
  gallery: IMAGE_TYPES,
  projects: IMAGE_TYPES,
  team: IMAGE_TYPES,
  seo: IMAGE_TYPES,
  resumes: Object.freeze({ 'application/pdf': 'pdf' }),
})

const folderSet = new Set(MEDIA_FOLDERS)
export const isMediaFolder = (name) => folderSet.has(name)

/**
 * `{ ok: true, extension }` or `{ ok: false, status, error }` for a normalized
 * MIME type (no parameters) and byte length.
 */
export function validateUpload(folder, contentType, byteLength) {
  if (!isMediaFolder(folder)) {
    return { ok: false, status: 400, error: 'unknown upload folder' }
  }
  if (!Number.isInteger(byteLength) || byteLength <= 0) {
    return { ok: false, status: 400, error: 'a file is required' }
  }
  if (byteLength > MAX_FILE_BYTES) {
    return { ok: false, status: 413, error: 'file is too large (4 MB maximum)' }
  }
  const extension = FOLDER_TYPES[folder][contentType]
  if (!extension) {
    return { ok: false, status: 415, error: 'unsupported file type' }
  }
  return { ok: true, extension }
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** File type from magic bytes; null when the content is not an allowed file. */
export function sniffFileType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg'
  }
  if (PNG_SIGNATURE.every((byte, index) => buffer[index] === byte)) {
    return 'image/png'
  }
  const head = buffer.toString('latin1', 0, 6)
  if (head === 'GIF87a' || head === 'GIF89a') return 'image/gif'
  if (
    buffer.toString('latin1', 0, 4) === 'RIFF' &&
    buffer.toString('latin1', 8, 12) === 'WEBP'
  ) {
    return 'image/webp'
  }
  if (buffer.toString('latin1', 4, 8) === 'ftyp') {
    const brands = buffer.toString('latin1', 8, Math.min(buffer.length, 32))
    if (brands.includes('avif') || brands.includes('avis')) return 'image/avif'
  }
  if (buffer.toString('latin1', 0, 5) === '%PDF-') return 'application/pdf'
  return null
}

/** `<folder>/<uuid>.<ext>` inside the media bucket; no user segments. */
export function buildObjectKey(folder, extension) {
  return `${folder}/${randomUUID()}.${extension}`
}

const MEDIA_KEY_PATTERN =
  /^(?:gallery|projects|team|seo|resumes)\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|gif|avif|pdf)$/

export const isMediaKey = (value) =>
  typeof value === 'string' && MEDIA_KEY_PATTERN.test(value)

/**
 * The object key when the URL points at this app's public media bucket.
 * Pass the Supabase URL so a same-shaped URL on another host never counts.
 */
export function parseMediaUrl(value, supabaseUrl) {
  if (typeof value !== 'string') return null
  let url
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (supabaseUrl) {
    let origin
    try {
      origin = new URL(supabaseUrl).origin
    } catch {
      return null
    }
    if (url.origin !== origin) return null
  }
  const prefix = '/storage/v1/object/public/media/'
  if (!url.pathname.startsWith(prefix)) return null
  const key = url.pathname.slice(prefix.length)
  return isMediaKey(key) ? key : null
}

export function publicMediaUrl(supabaseUrl, key) {
  const base = String(supabaseUrl).replace(/\/+$/, '')
  return `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${key}`
}

/* ---------- Cleanup diff ---------- */

/** Media-bearing fields per resource; the one list cleanup trusts. */
export function fileUrls(resource, record) {
  if (!record) return []
  const urls = []
  if (resource === 'projects') {
    urls.push(record.image?.src)
    urls.push(...(record.screenshots ?? []).map((shot) => shot?.src))
  } else if (resource === 'team') {
    urls.push(record.avatar?.src, record.avatar?.darkSrc, record.resumeUrl)
  } else if (resource === 'gallery') {
    urls.push(record.src)
  } else if (resource === 'seo') {
    urls.push(record.ogImage)
  }
  return urls.filter((url) => typeof url === 'string' && url !== '')
}

/** Keys present before a save and gone after it (never external URLs). */
export function removedMediaKeys(resource, before, after, supabaseUrl) {
  const next = new Set(fileUrls(resource, after))
  const keys = new Set()
  for (const url of fileUrls(resource, before)) {
    if (next.has(url)) continue
    const key = parseMediaUrl(url, supabaseUrl)
    if (key) keys.add(key)
  }
  return [...keys]
}

/**
 * Removed keys that no current row still references. `rows` must be the
 * resource's full current set; without it nothing is safe to delete.
 */
export function unreferencedMediaKeys(
  resource,
  before,
  after,
  rows,
  supabaseUrl,
) {
  if (!Array.isArray(rows)) return []
  const removed = removedMediaKeys(resource, before, after, supabaseUrl)
  if (removed.length === 0) return []

  const inUse = new Set()
  for (const row of rows) {
    for (const url of fileUrls(resource, row)) {
      const key = parseMediaUrl(url, supabaseUrl)
      if (key) inUse.add(key)
    }
  }
  return removed.filter((key) => !inUse.has(key))
}
