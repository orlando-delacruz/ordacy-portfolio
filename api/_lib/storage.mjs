// Supabase Storage REST helpers shared by the weekly backup and media uploads.
//
// The service-role key stays server-side; callers pass it explicitly. Object
// keys are built by callers from allowlists, never from user input.

const STORAGE_TIMEOUT_MS = 30000

export function storageFetch(url, serviceRoleKey, path, init = {}) {
  return fetch(`${url}/storage/v1${path}`, {
    ...init,
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(STORAGE_TIMEOUT_MS),
  })
}

export const encodeKey = (key) =>
  key
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/')

async function responseMessage(response) {
  try {
    const body = await response.json()
    return typeof body?.message === 'string' ? body.message : ''
  } catch {
    return ''
  }
}

async function responseError(response) {
  try {
    const body = await response.json()
    return {
      code: typeof body?.code === 'string' ? body.code : '',
      message: typeof body?.message === 'string' ? body.message : '',
    }
  } catch {
    return { code: '', message: '' }
  }
}

/** The bucket object, or null when it does not exist. */
export async function getBucket(url, serviceRoleKey, bucket) {
  const response = await storageFetch(url, serviceRoleKey, `/bucket/${bucket}`)
  if (response.ok) return response.json()

  // Supabase reports a missing bucket as HTTP 400 with a `NoSuchBucket` body,
  // so the stable `code` field decides, not the status.
  const missing = await responseError(response)
  if (
    response.status === 404 ||
    missing.code === 'NoSuchBucket' ||
    /not found/i.test(missing.message)
  ) {
    return null
  }
  throw new Error(`reading the ${bucket} bucket failed (${response.status})`)
}

/** Creates the bucket when missing; forces the requested visibility otherwise. */
export async function ensureBucket(
  url,
  serviceRoleKey,
  bucket,
  { public: isPublic },
) {
  const existing = await getBucket(url, serviceRoleKey, bucket)
  if (existing) {
    if (existing.public === isPublic) return

    const updated = await storageFetch(
      url,
      serviceRoleKey,
      `/bucket/${bucket}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ public: isPublic }),
      },
    )
    if (!updated.ok) {
      throw new Error(
        `updating the ${bucket} bucket failed (${updated.status})`,
      )
    }
    return
  }

  const created = await storageFetch(url, serviceRoleKey, '/bucket', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: bucket, name: bucket, public: isPublic }),
  })
  if (created.ok) return

  const createdMessage = await responseMessage(created)
  if (created.status === 400 && /already exists/i.test(createdMessage)) return
  throw new Error(`creating the ${bucket} bucket failed (${created.status})`)
}

export async function uploadObject(
  url,
  serviceRoleKey,
  bucket,
  key,
  body,
  contentType,
  { upsert = false } = {},
) {
  const response = await storageFetch(
    url,
    serviceRoleKey,
    `/object/${bucket}/${encodeKey(key)}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': contentType,
        ...(upsert ? { 'x-upsert': 'true' } : {}),
      },
      body,
    },
  )
  if (!response.ok) {
    throw new Error(`uploading ${key} failed (${response.status})`)
  }
}

/** Deletes one object; a missing object counts as already deleted. */
export async function deleteObject(url, serviceRoleKey, bucket, key) {
  const response = await storageFetch(
    url,
    serviceRoleKey,
    `/object/${bucket}/${encodeKey(key)}`,
    { method: 'DELETE' },
  )
  if (response.ok) return

  const missing = await responseError(response)
  if (response.status === 404 || /not found/i.test(missing.message)) return
  throw new Error(`deleting ${key} failed (${response.status})`)
}
