import { MessagesSquare } from 'lucide-react'
import { useState } from 'react'
import { Section } from '@/components/ui/Section'
import { TestimonialCard } from '@/features/testimonials/components/TestimonialCard'
import { TestimonialLightbox } from '@/features/testimonials/components/TestimonialLightbox'
import { testimonials } from '../home.data'
import type { Testimonial } from '../home.data'
import * as S from './styles/testimonials.styled'
import { sectionCopy } from '@/data'

// Pixels of marquee travel per second; duration is derived from this so the
// perceived speed stays similar whatever the card count/width.
const PX_PER_SECOND = 40
const ESTIMATED_CARD_WIDTH = 320 // clamp() midpoint, in px

const items = testimonials

type OpenState = {
  index: number
  trigger: HTMLButtonElement
} | null

export function Testimonials() {
  return <TestimonialsMarquee />
}

function TestimonialsMarquee() {
  const [open, setOpen] = useState<OpenState>(null)
  const duration =
    (items.length * (ESTIMATED_CARD_WIDTH + 24)) / PX_PER_SECOND

  const openTestimonial = (
    testimonial: Testimonial,
    trigger: HTMLButtonElement,
  ) => {
    const index = items.findIndex((item) => item.id === testimonial.id)
    if (index >= 0) setOpen({ index, trigger })
  }

  const close = () => setOpen(null)

  const previous = () =>
    setOpen((current) =>
      current
        ? {
            ...current,
            index: (current.index - 1 + items.length) % items.length,
          }
        : null,
    )

  const next = () =>
    setOpen((current) =>
      current
        ? {
            ...current,
            index: (current.index + 1) % items.length,
          }
        : null,
    )

  const current = open ? items[open.index] : null

  return (
    <>
      <Section id="testimonials" {...sectionCopy('home', 'testimonials')}>
        <S.Viewport role="region" aria-label="Client testimonials">
          <S.Track
            as="ul"
            $duration={duration}
            $paused={open !== null}
          >
            {[...items, ...items].map((testimonial, index) => {
              const isDuplicate = index >= items.length

              return (
                <TestimonialCard
                  key={`${testimonial.id}-${index}`}
                  testimonial={testimonial}
                  layout="marquee"
                  hidden={isDuplicate}
                  onOpen={openTestimonial}
                />
              )
            })}
          </S.Track>
        </S.Viewport>

        <S.Actions>
          <S.PrimaryButton to="/testimonials">
            <MessagesSquare size={18} strokeWidth={2} aria-hidden="true" />
            View All Testimonials
          </S.PrimaryButton>
        </S.Actions>
      </Section>

      {open && current && (
        <TestimonialLightbox
          testimonial={current}
          index={open.index}
          total={items.length}
          onPrevious={previous}
          onNext={next}
          onClose={close}
          returnFocusTo={open.trigger}
        />
      )}
    </>
  )
}
