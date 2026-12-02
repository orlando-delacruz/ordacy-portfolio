import type { ReactNode } from 'react'
import { Lightbox } from '@/components/ui/Lightbox'
import * as S from './styles/dialog.styled'

type AdminDialogProps = {
  title: string
  /** Banner icon tile. */
  icon: ReactNode
  subtitle?: string
  closeLabel: string
  onClose: () => void
  returnFocusTo: HTMLElement | null
  /** Fixed bar below the scrollable body. */
  footer?: ReactNode
  children: ReactNode
}

/** The one admin modal: branded banner, scrolling body, optional footer. */
export function AdminDialog({
  title,
  icon,
  subtitle,
  closeLabel,
  onClose,
  returnFocusTo,
  footer,
  children,
}: AdminDialogProps) {
  return (
    <Lightbox
      title={title}
      closeLabel={closeLabel}
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      feature={{ icon, subtitle }}
      size="lg"
    >
      <S.Shell>
        <S.Body>{children}</S.Body>
        {footer && <S.Footer>{footer}</S.Footer>}
      </S.Shell>
    </Lightbox>
  )
}
