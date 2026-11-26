import { useEffect, useRef } from 'react'
import Swal from 'sweetalert2'
import { useAppTheme } from '@/app/theme-context'
import { swalTheme } from './swal'

type ConfirmDialogProps = {
  title: string
  message: string
  confirmLabel?: string
  /** Resolve true when the action succeeded. */
  onConfirm: () => Promise<boolean>
  onClose: () => void
  returnFocusTo?: HTMLElement | null
}

/** Destructive-action confirmation in a SweetAlert2 modal. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete permanently',
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const { theme } = useAppTheme()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    void (async () => {
      const result = await Swal.fire({
        ...swalTheme(theme),
        title,
        text: message,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: confirmLabel,
        cancelButtonText: 'Cancel',
        focusCancel: true,
        reverseButtons: true,
      })
      if (result.isConfirmed) await onConfirm()
      onClose()
    })()
  }, [confirmLabel, message, onClose, onConfirm, theme, title])

  return null
}
