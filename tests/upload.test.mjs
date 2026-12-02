import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MAX_FILE_BYTES,
  MEDIA_FOLDERS,
  buildObjectKey,
  fileUrls,
  isMediaKey,
  isMediaFolder,
  parseMediaUrl,
  publicMediaUrl,
  removedMediaKeys,
  sniffFileType,
  unreferencedMediaKeys,
  validateUpload,
} from '../api/_lib/upload.mjs'

const pad = (head) => Buffer.concat([Buffer.from(head, 'latin1'), Buffer.alloc(16)])

const SAMPLES = {
  'image/png': Buffer.from(
    '89504e470d0a1a0a0000000d4948445200000001',
    'hex',
  ),
  'image/jpeg': Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]),
  'image/gif': pad('GIF89a'),
  'image/webp': Buffer.concat([
    Buffer.from('RIFF', 'latin1'),
    Buffer.alloc(4),
    Buffer.from('WEBP', 'latin1'),
    Buffer.alloc(8),
  ]),
  'image/avif': Buffer.concat([
    Buffer.from([0, 0, 0, 0x1c]),
    Buffer.from('ftypavif', 'latin1'),
    Buffer.alloc(8),
  ]),
  'application/pdf': pad('%PDF-1.7'),
}

const uuid = '123e4567-e89b-42d3-a456-426614174000'
const SUPABASE_URL = 'https://demo.supabase.co'
const mediaUrl = (folder, ext = 'png') =>
  `${SUPABASE_URL}/storage/v1/object/public/media/${folder}/${uuid}.${ext}`

test('the folder allowlist and the media bucket stay fixed', () => {
  assert.deepEqual([...MEDIA_FOLDERS], [
    'gallery',
    'projects',
    'team',
    'seo',
    'resumes',
  ])
  assert.equal(isMediaFolder('gallery'), true)
  assert.equal(isMediaFolder('backups'), false)
  assert.equal(isMediaFolder(''), false)
})

test('uploads reject unknown folders, empty files, oversized files, bad types', () => {
  assert.equal(validateUpload('secrets', 'image/png', 100).status, 400)
  assert.equal(validateUpload('gallery', 'image/png', 0).status, 400)
  assert.equal(
    validateUpload('gallery', 'image/png', MAX_FILE_BYTES + 1).status,
    413,
  )
  assert.equal(validateUpload('gallery', 'application/pdf', 100).status, 415)
  assert.equal(validateUpload('resumes', 'image/png', 100).status, 415)
  assert.equal(
    validateUpload('gallery', 'image/png', MAX_FILE_BYTES).ok,
    true,
  )
  assert.deepEqual(validateUpload('gallery', 'image/jpeg', 100), {
    ok: true,
    extension: 'jpg',
  })
  assert.deepEqual(validateUpload('resumes', 'application/pdf', 100), {
    ok: true,
    extension: 'pdf',
  })
})

test('magic bytes name the real file type and reject impostors', () => {
  for (const [mime, buffer] of Object.entries(SAMPLES)) {
    assert.equal(sniffFileType(buffer), mime)
  }
  assert.equal(sniffFileType(pad('not a file')), null)
  assert.equal(sniffFileType(Buffer.alloc(4)), null)
  assert.equal(sniffFileType(null), null)
})

test('object keys are generated media paths with no user segments', () => {
  const key = buildObjectKey('projects', 'webp')
  assert.match(key, /^projects\/[0-9a-f-]{36}\.webp$/)
  assert.equal(isMediaKey(key), true)
  assert.equal(buildObjectKey('gallery', 'png') === key, false)
})

test('media keys accept only the generated shape', () => {
  assert.equal(isMediaKey(`gallery/${uuid}.png`), true)
  assert.equal(isMediaKey(`resumes/${uuid}.pdf`), true)
  assert.equal(isMediaKey(`backups/${uuid}.png`), false)
  assert.equal(isMediaKey(`gallery/${uuid}.exe`), false)
  assert.equal(isMediaKey(`gallery/../${uuid}.png`), false)
  assert.equal(isMediaKey('https://example.com/x.png'), false)
})

test('media URLs round-trip and external URLs are not ours', () => {
  for (const folder of ['gallery', 'projects', 'team', 'seo', 'resumes']) {
    const ext = folder === 'resumes' ? 'pdf' : 'png'
    const url = mediaUrl(folder, ext)
    assert.equal(parseMediaUrl(url), `${folder}/${uuid}.${ext}`)
    assert.equal(parseMediaUrl(url, SUPABASE_URL), `${folder}/${uuid}.${ext}`)
  }
  assert.equal(parseMediaUrl('https://example.com/a.png', SUPABASE_URL), null)
  assert.equal(
    parseMediaUrl(
      `https://other.supabase.co/storage/v1/object/public/media/gallery/${uuid}.png`,
      SUPABASE_URL,
    ),
    null,
  )
  assert.equal(
    parseMediaUrl(
      `${SUPABASE_URL}/storage/v1/object/public/backups/${uuid}.png`,
      SUPABASE_URL,
    ),
    null,
  )
  assert.equal(parseMediaUrl('/media/gallery/a.png', SUPABASE_URL), null)
  assert.equal(parseMediaUrl('', SUPABASE_URL), null)

  assert.equal(
    publicMediaUrl('https://demo.supabase.co/', `gallery/${uuid}.png`),
    `https://demo.supabase.co/storage/v1/object/public/media/gallery/${uuid}.png`,
  )
})

test('every media-bearing field per resource is listed once', () => {
  const first = mediaUrl('projects', 'png')
  const second = mediaUrl('projects', 'webp')
  const projects = {
    image: { src: first, alt: 'One' },
    screenshots: [
      { src: second, alt: 'Two' },
      { src: '/projects/local.png', alt: 'Local' },
    ],
  }
  assert.deepEqual(fileUrls('projects', projects), [
    first,
    second,
    '/projects/local.png',
  ])

  const avatar = mediaUrl('team', 'png')
  const dark = mediaUrl('team', 'webp')
  const resume = mediaUrl('resumes', 'pdf')
  assert.deepEqual(
    fileUrls('team', {
      avatar: { src: avatar, darkSrc: dark, alt: 'Photo' },
      resumeUrl: resume,
    }),
    [avatar, dark, resume],
  )
  assert.deepEqual(fileUrls('gallery', { src: avatar }), [avatar])
  assert.deepEqual(fileUrls('seo', { ogImage: dark }), [dark])
  assert.deepEqual(fileUrls('team', { avatar: null, resumeUrl: null }), [])
  assert.deepEqual(fileUrls('pages', { src: avatar }), [])
  assert.deepEqual(fileUrls('gallery', null), [])
})

test('cleanup keeps retained and external files, drops replaced media', () => {
  const retained = mediaUrl('projects', 'png')
  const dropped = mediaUrl('projects', 'webp')
  const external = 'https://cdn.example.com/old.png'
  const before = {
    image: { src: external, alt: 'Old' },
    screenshots: [
      { src: retained, alt: 'Keep' },
      { src: dropped, alt: 'Drop' },
    ],
  }
  const after = {
    image: { src: mediaUrl('projects', 'jpg'), alt: 'New' },
    screenshots: [
      { src: retained, alt: 'Keep' },
      { src: external, alt: 'Now used' },
    ],
  }
  assert.deepEqual(removedMediaKeys('projects', before, after, SUPABASE_URL), [
    `projects/${uuid}.webp`,
  ])
  assert.deepEqual(removedMediaKeys('projects', before, null, SUPABASE_URL), [
    `projects/${uuid}.png`,
    `projects/${uuid}.webp`,
  ])
  assert.deepEqual(
    removedMediaKeys('team', { avatar: null }, null, SUPABASE_URL),
    [],
  )
})

test('a declared image type must match the magic bytes', () => {
  const pdf = SAMPLES['application/pdf']
  assert.equal(validateUpload('projects', 'image/png', pdf.length).ok, true)
  assert.notEqual(sniffFileType(pdf), 'image/png')
})

test('shared media is kept while any row still references it', () => {
  const shared = mediaUrl('gallery', 'png')
  const replacement = mediaUrl('gallery', 'webp')
  const before = { src: shared }
  const after = { src: replacement }
  const key = `gallery/${uuid}.png`

  assert.deepEqual(
    unreferencedMediaKeys('gallery', before, after, [after], SUPABASE_URL),
    [key],
  )
  assert.deepEqual(
    unreferencedMediaKeys(
      'gallery',
      before,
      after,
      [after, { src: shared }],
      SUPABASE_URL,
    ),
    [],
  )
  assert.deepEqual(
    unreferencedMediaKeys('gallery', before, after, undefined, SUPABASE_URL),
    [],
  )
})
