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
      closeLabel="Close feedback form"
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      size="lg"
      scrollBody
      feature={{
        icon: <MessageSquarePlus size={24} strokeWidth={2} aria-hidden="true" />,
      }}
    >
      <FeedbackForm onClose={onClose} />
    </Lightbox>
  )
}
