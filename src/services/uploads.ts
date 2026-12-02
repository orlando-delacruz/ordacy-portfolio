// Admin file uploads. Files go through the authenticated API, which validates
// them (type, magic bytes, size) and writes to the Supabase Storage media
// bucket. The UI never talks to Storage directly.
import { getAccessToken } from './supabase'

export type UploadFolder = 'gallery' | 'projects' | 'team' | 'seo' | 'resumes'

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024

const IMAGE_TYPES = 'image/jpeg,image/png,image/webp,image/gif,image/avif'

export const UPLOAD_ACCEPT: Record<UploadFolder, string> = {
  gallery: IMAGE_TYPES,
  projects: IMAGE_TYPES,
  team: IMAGE_TYPES,
  seo: IMAGE_TYPES,
  resumes: 'application/pdf',
}

export const IMAGE_HINT = 'JPEG, PNG, WebP, GIF, or AVIF, up to 4 MB.'
export const RESUME_HINT = 'PDF, up to 4 MB.'

async function authToken() {
  const token = await getAccessToken()
  if (!token) {
    throw new Error('You are signed out. Sign in again to continue.')
  }
  return token
}

async function readError(response: Response) {
  try {
    const payload = (await response.json()) as { error?: unknown }
    if (typeof payload.error === 'string') return payload.error
  } catch {
    // Non-JSON error body: fall back to the status message.
  }
  return `Upload failed with status ${response.status}.`
}

/** Uploads one file and returns its public URL. */
export async function uploadFile(
  file: File,
  folder: UploadFolder,
): Promise<string> {
  const response = await fetch(`/api/upload?folder=${folder}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await authToken()}`,
      'Content-Type': file.type || 'application/octet-stream',
    },
    body: file,
  })
  if (!response.ok) throw new Error(await readError(response))

  const payload = (await response.json()) as { url?: unknown }
  if (typeof payload.url !== 'string') {
    throw new Error('The upload returned no file URL.')
  }
  return payload.url
}

/** True only when the media bucket answers the authenticated check. */
export async function probeStorage(): Promise<boolean> {
  try {
    const response = await fetch('/api/upload', {
      headers: { Authorization: `Bearer ${await authToken()}` },
    })
    if (!response.ok) return false
    const payload = (await response.json()) as { ok?: unknown }
    return payload.ok === true
  } catch {
    return false
  }
}
