import { ArrowDown, ArrowUp, CircleAlert, ImagePlus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import type { ProjectShot } from '@/data'
import {
  MAX_UPLOAD_BYTES,
  UPLOAD_ACCEPT,
  uploadFile,
} from '@/services/uploads'
import { useUploadActivity } from './upload-activity'
import * as F from './styles/form.styled'
import * as S from './styles/file-field.styled'
import * as U from './styles/admin-ui.styled'

type ShotsFieldProps = {
  /** Form field name carrying the shots as a JSON array. */
  name: string
  label: string
  defaultValue: readonly ProjectShot[]
  /** Validation message from the surrounding form. */
  error?: string
}

/** Repeatable project screenshots: upload, alt text, order, remove. */
export function ShotsField({ name, label, defaultValue, error: formError }: ShotsFieldProps) {
  const hiddenRef = useRef<HTMLInputElement>(null)
  const pickerRef = useRef<HTMLInputElement>(null)
  const uploadActivity = useUploadActivity()
  const [shots, setShots] = useState<ProjectShot[]>(() => [...defaultValue])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const errorId = `${name}-error`

  const commit = (next: ProjectShot[]) => {
    setShots(next)
    if (hiddenRef.current) {
      hiddenRef.current.value = JSON.stringify(next)
      // A native change lets a surrounding form mark itself dirty.
      hiddenRef.current.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!UPLOAD_ACCEPT.projects.split(',').includes(file.type)) {
      setError('Choose a JPEG, PNG, WebP, GIF, or AVIF image.')
      return
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('The file is larger than 4 MB.')
      return
    }

    setError('')
    setBusy(true)
    uploadActivity?.beginUpload()
    try {
      const url = await uploadFile(file, 'projects')
      commit([...shots, { src: url, alt: '' }])
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : 'Upload failed.',
      )
    } finally {
      uploadActivity?.endUpload()
      setBusy(false)
    }
  }

  const move = (index: number, delta: number) => {
    const target = index + delta
    if (target < 0 || target >= shots.length) return
    const next = [...shots]
    const [shot] = next.splice(index, 1)
    next.splice(target, 0, shot)
    commit(next)
  }

  return (
    <F.Field data-wide>
      <F.Label as="span">
        <span>
          {label}
          <F.Optional>(Optional)</F.Optional>
        </span>
      </F.Label>
      <input
        ref={hiddenRef}
        type="hidden"
        name={name}
        value={JSON.stringify(shots)}
        readOnly
      />
      {shots.length > 0 && (
        <S.Shots>
          {shots.map((shot, index) => (
            <S.Shot key={`${shot.src}-${index}`}>
              <S.Thumb src={shot.src} alt="" loading="lazy" decoding="async" />
              <F.Input
                value={shot.alt}
                placeholder="Alt text"
                aria-label={`Screenshot ${index + 1} alt text`}
                onChange={(event) =>
                  commit(
                    shots.map((item, itemIndex) =>
                      itemIndex === index
                        ? { ...item, alt: event.target.value }
                        : item,
                    ),
                  )
                }
              />
              <S.ShotActions>
                <U.IconButton
                  type="button"
                  $lg
                  aria-label={`Move screenshot ${index + 1} up`}
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                >
                  <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
                </U.IconButton>
                <U.IconButton
                  type="button"
                  $lg
                  aria-label={`Move screenshot ${index + 1} down`}
                  onClick={() => move(index, 1)}
                  disabled={index === shots.length - 1}
                >
                  <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
                </U.IconButton>
                <U.IconButton
                  type="button"
                  $danger
                  $lg
                  aria-label={`Remove screenshot ${index + 1}`}
                  onClick={() => commit(shots.filter((_, itemIndex) => itemIndex !== index))}
                >
                  <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
                </U.IconButton>
              </S.ShotActions>
            </S.Shot>
          ))}
        </S.Shots>
      )}
      <S.Row>
        <U.SecondaryAction
          type="button"
          aria-label={`Add screenshot to ${label}`}
          aria-describedby={error || formError ? errorId : undefined}
          onClick={() => pickerRef.current?.click()}
          disabled={busy}
        >
          <ImagePlus size={16} strokeWidth={2} aria-hidden="true" />
          {busy ? 'Uploading…' : 'Add screenshot'}
        </U.SecondaryAction>
      </S.Row>
      <input
        ref={pickerRef}
        type="file"
        accept={UPLOAD_ACCEPT.projects}
        hidden
        onChange={onPick}
      />
      {(error || formError) && (
        <F.ErrorText id={errorId} role="alert">
          <CircleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
          {error || formError}
        </F.ErrorText>
      )}
    </F.Field>
  )
}
