import { CircleAlert, Save, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { AdminDialog } from './AdminDialog'
import { UploadActivityContext } from './upload-activity'
import * as F from './styles/form.styled'
import * as U from './styles/admin-ui.styled'

export type FieldErrors = Record<string, string>

type FormDialogProps = {
  title: string
  submitLabel?: string
  /** Returns field errors keyed by input name; empty means valid. */
  validate: (data: FormData) => FieldErrors
  /** Resolve true to close the dialog. */
  onSave: (data: FormData) => Promise<boolean>
  onClose: () => void
  returnFocusTo: HTMLButtonElement | null
  children: (errors: FieldErrors) => ReactNode
  /** Banner icon tile; every admin dialog carries one. */
  icon: ReactNode
  subtitle?: string
}

/** Create/edit dialog: admin shell + uncontrolled form + validation. */
export function FormDialog({
  title,
  submitLabel = 'Save changes',
  validate,
  onSave,
  onClose,
  returnFocusTo,
  children,
  icon,
  subtitle,
}: FormDialogProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [uploads, setUploads] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const uploading = uploads > 0

  const uploadActivity = useMemo(
    () => ({
      beginUpload: () => setUploads((count) => count + 1),
      endUpload: () => setUploads((count) => Math.max(0, count - 1)),
    }),
    [],
  )

  // Native listeners also catch the change the custom Dropdown dispatches.
  useEffect(() => {
    const form = formRef.current
    if (!form) return
    const mark = () => setDirty(true)
    form.addEventListener('input', mark)
    form.addEventListener('change', mark)
    return () => {
      form.removeEventListener('input', mark)
      form.removeEventListener('change', mark)
    }
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Implicit submit (Enter) must obey the same upload lock as the button.
    if (busy || uploading) return
    const form = event.currentTarget
    const data = new FormData(form)
    const found = validate(data)
    setErrors(found)

    const first = Object.keys(found)[0]
    if (first) {
      const element = form.elements.namedItem(first)
      if (element instanceof HTMLElement) element.focus()
      return
    }

    setBusy(true)
    const saved = await onSave(data)
    setBusy(false)
    if (saved) onClose()
  }

  const errorCount = Object.keys(errors).length
  const formId = 'admin-dialog-form'

  const alert =
    errorCount > 0 ? (
      <F.ErrorText role="alert">
        <CircleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
        Fix {errorCount === 1 ? 'the highlighted field' : `${errorCount} highlighted fields`} to save.
      </F.ErrorText>
    ) : null

  const actions = (
    <>
      <U.SecondaryAction type="button" onClick={onClose} disabled={busy}>
        <X size={16} strokeWidth={2} aria-hidden="true" />
        Cancel
      </U.SecondaryAction>
      <U.PrimaryAction
        type="submit"
        form={formId}
        disabled={busy || uploading || !dirty}
      >
        <Save size={16} strokeWidth={2} aria-hidden="true" />
        {busy ? 'Saving…' : uploading ? 'Uploading…' : submitLabel}
      </U.PrimaryAction>
    </>
  )

  return (
    <AdminDialog
      title={title}
      icon={icon}
      subtitle={subtitle}
      closeLabel="Close without saving"
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      footer={actions}
    >
      <F.Form id={formId} ref={formRef} onSubmit={submit} noValidate>
        {alert}
        <UploadActivityContext.Provider value={uploadActivity}>
          {children(errors)}
        </UploadActivityContext.Provider>
      </F.Form>
    </AdminDialog>
  )
}
