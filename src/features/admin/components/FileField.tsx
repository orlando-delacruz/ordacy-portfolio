import { CircleAlert, FileText, ImageUp, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  IMAGE_HINT,
  MAX_UPLOAD_BYTES,
  RESUME_HINT,
  UPLOAD_ACCEPT,
  uploadFile,
} from '@/services/uploads'
import type { UploadFolder } from '@/services/uploads'
import { useUploadActivity } from './upload-activity'
import * as F from './styles/form.styled'
import * as S from './styles/file-field.styled'
import * as U from './styles/admin-ui.styled'

type FileFieldProps = {
  /** Form field name; a hidden input keeps FormData and dirty tracking working. */
  name: string
  label: string
  folder: UploadFolder
  defaultValue?: string | null
  optional?: boolean
  /** Shows the red required marker; uploads are validated by the form. */
  required?: boolean
  hint?: string
  /** Hides the helper text under the picker. */
  hideHint?: boolean
  /** Show Remove; leave off when the field is required. */
  removable?: boolean
  /** Validation message from the surrounding form. */
  error?: string
}

const fileName = (value: string) => {
  try {
    const name = new URL(value, 'http://localhost').pathname.split('/').pop()
    return name || 'Uploaded file'
  } catch {
    return 'Uploaded file'
  }
}

/** One uploaded file: responsive preview card with Upload/Replace/Remove. */
export function FileField({
  name,
  label,
  folder,
  defaultValue,
  optional,
  required,
  hint,
  hideHint,
  removable,
  error: formError,
}: FileFieldProps) {
  const hiddenRef = useRef<HTMLInputElement>(null)
  const pickerRef = useRef<HTMLInputElement>(null)
  const uploadActivity = useUploadActivity()
  const [current, setCurrent] = useState(defaultValue ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const hintId = `${name}-hint`
  const errorId = `${name}-error`
  const describedBy =
    [
      !hideHint ? hintId : '',
      error || formError ? errorId : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined
  const actionLabel = `${
    busy ? 'Uploading' : current ? 'Replace' : 'Upload'
  } ${label}${required ? ', required' : optional ? ', optional' : ''}`

  const update = (value: string) => {
    setCurrent(value)
    if (hiddenRef.current) {
      hiddenRef.current.value = value
      // A native change lets a surrounding form mark itself dirty.
      hiddenRef.current.dispatchEvent(new Event('change', { bubbles: true }))
    }
  }

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    if (!UPLOAD_ACCEPT[folder].split(',').includes(file.type)) {
      setError(
        folder === 'resumes'
          ? 'Choose a PDF file.'
          : 'Choose a JPEG, PNG, WebP, GIF, or AVIF image.',
      )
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
      update(await uploadFile(file, folder))
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : 'Upload failed.',
      )
    } finally {
      uploadActivity?.endUpload()
      setBusy(false)
    }
  }

  const isPdf = folder === 'resumes'

  return (
    <F.Field>
      <F.Label as="span">
        <span>
          {label}
          {required && <F.Required aria-hidden="true">*</F.Required>}
          {optional && <F.Optional>(Optional)</F.Optional>}
        </span>
      </F.Label>
      <input
        ref={hiddenRef}
        type="hidden"
        name={name}
        value={current}
        readOnly
      />
      <S.MediaCard>
        <S.MediaPreview $empty={!current}>
          {current ? (
            isPdf ? (
              <S.FileChip>
                <FileText size={20} strokeWidth={2} aria-hidden="true" />
                <span>{fileName(current)}</span>
              </S.FileChip>
            ) : (
              <img src={current} alt="" loading="lazy" decoding="async" />
            )
          ) : (
            <>
              <S.EmptyIcon aria-hidden="true">
                <ImageUp size={20} strokeWidth={2} />
              </S.EmptyIcon>
              <span>No file yet</span>
            </>
          )}
        </S.MediaPreview>
        <S.MediaInfo>
          <S.MediaStatus>
            {current ? fileName(current) : 'Choose a file from your device.'}
          </S.MediaStatus>
          <S.Actions>
            <U.SecondaryAction
              type="button"
              aria-label={actionLabel}
              aria-describedby={describedBy}
              onClick={() => pickerRef.current?.click()}
              disabled={busy}
            >
              <ImageUp size={16} strokeWidth={2} aria-hidden="true" />
              {busy ? 'Uploading…' : current ? 'Replace' : 'Upload'}
            </U.SecondaryAction>
            {removable && current && (
              <U.IconButton
                type="button"
                $danger
                $lg
                aria-label={`Remove ${label}`}
                onClick={() => update('')}
                disabled={busy}
              >
                <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
              </U.IconButton>
            )}
          </S.Actions>
          {!hideHint && (
            <F.Hint id={hintId}>
              {hint ?? (isPdf ? RESUME_HINT : IMAGE_HINT)}
            </F.Hint>
          )}
        </S.MediaInfo>
      </S.MediaCard>
      <input
        ref={pickerRef}
        type="file"
        accept={UPLOAD_ACCEPT[folder]}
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
