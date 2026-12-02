import { Lightbox } from '@/components/ui/Lightbox'
import { FeedbackForm } from './FeedbackForm'

type FeedbackDialogProps = {
  onClose: () => void
  returnFocusTo: HTMLElement | null
}

/** The public feedback form, mounted only while its dialog is open. */
export function FeedbackDialog({
  onClose,
  returnFocusTo,
}: FeedbackDialogProps) {
  return (
    <Lightbox
      title="Give us feedback"
      closeLabel="Close feedback form"
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      size="lg"
    >
      <FeedbackForm onClose={onClose} />
    </Lightbox>
  )
}
