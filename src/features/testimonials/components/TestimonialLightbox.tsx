import {
  ChevronLeft,
  ChevronRight,
  MessageSquareQuote,
  Star,
} from 'lucide-react'
import { useEffect } from 'react'
import { Lightbox } from '@/components/ui/Lightbox'
import type { Testimonial } from '@/data'
import * as S from '../styles/testimonial-lightbox.styled'

type TestimonialLightboxProps = {
  testimonial: Testimonial
  index: number
  total: number
  onPrevious: () => void
  onNext: () => void
  onClose: () => void
  returnFocusTo: HTMLElement | null
}

/** Full testimonial reader with lightbox-style previous/next navigation. */
export function TestimonialLightbox({
  testimonial,
  index,
  total,
  onPrevious,
  onNext,
  onClose,
  returnFocusTo,
}: TestimonialLightboxProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onPrevious()
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        onNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onNext, onPrevious])

  return (
    <Lightbox
      title="Client testimonial"
      closeLabel="Close testimonial"
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      scrollBody
      feature={{
        icon: (
          <MessageSquareQuote size={24} strokeWidth={2} aria-hidden="true" />
        ),
        subtitle: 'Shared with permission',
      }}
    >
      <S.Content>
        {testimonial.rating !== null && (
          <S.Rating>
            <S.Stars
              role="img"
              aria-label={`${testimonial.rating} out of 5 stars`}
            >
              {Array.from({ length: testimonial.rating }).map((_, star) => (
                <Star
                  key={star}
                  size={18}
                  strokeWidth={2}
                  fill="currentColor"
                  aria-hidden="true"
                />
              ))}
            </S.Stars>
            <S.RatingValue>{testimonial.rating}.0</S.RatingValue>
          </S.Rating>
        )}

        <S.Quote>“{testimonial.quote}”</S.Quote>

        <S.Author>
          <S.Avatar aria-hidden="true">{testimonial.initials}</S.Avatar>
          <S.AuthorInfo>
            <S.AuthorName>{testimonial.name}</S.AuthorName>
            <S.AuthorRole>
              {testimonial.role} · {testimonial.company}
            </S.AuthorRole>
          </S.AuthorInfo>
        </S.Author>

        <S.Nav>
          <S.NavButton
            type="button"
            aria-label="Previous testimonial"
            onClick={onPrevious}
          >
            <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
            Previous
          </S.NavButton>
          <S.Count aria-live="polite">
            {index + 1} of {total}
          </S.Count>
          <S.NavButton
            type="button"
            aria-label="Next testimonial"
            onClick={onNext}
          >
            Next
            <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
          </S.NavButton>
        </S.Nav>
      </S.Content>
    </Lightbox>
  )
}
