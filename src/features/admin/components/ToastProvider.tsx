import { useCallback, useMemo } from 'react'
import type { ReactNode } from 'react'
import Swal from 'sweetalert2'
import { useAppTheme } from '@/app/theme-context'
import { swalTheme } from './swal'
import { ToastContext } from './toast-context'
import type { ToastTone } from './toast-context'

/** Success and error feedback for admin actions, as SweetAlert2 toasts. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const { theme } = useAppTheme()

  const show = useCallback(
    (message: string, tone: ToastTone = 'success') => {
      void Swal.fire({
        ...swalTheme(theme),
        toast: true,
        position: 'bottom-end',
        icon: tone === 'success' ? 'success' : 'error',
        titleText: message,
        showConfirmButton: false,
        // Errors linger; success confirmations clear quickly.
        timer: tone === 'error' ? 6000 : 3000,
        timerProgressBar: true,
      })
    },
    [theme],
  )

  const api = useMemo(() => ({ show }), [show])

  return <ToastContext.Provider value={api}>{children}</ToastContext.Provider>
}
