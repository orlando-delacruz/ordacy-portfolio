import { MessageSquarePlus } from 'lucide-react'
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
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      size="lg"
      scrollBody
      hideClose
      feature={{
        icon: <MessageSquarePlus size={24} strokeWidth={2} aria-hidden="true" />,
      }}
    >
      <FeedbackForm onClose={onClose} />
    </Lightbox>
  )
}
