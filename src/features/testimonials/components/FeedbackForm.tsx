import {
  AlertCircle,
  Briefcase,
  Building2,
  MessageSquareQuote,
  Send,
  Star,
  User,
  X,
} from 'lucide-react'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { StatePanel } from '@/components/state/StatePanel'
import { Spinner } from '@/components/state/Spinner'
import { SelectField } from '@/components/ui/SelectField'
import { submitTestimonial } from '@/services/feedback'
import type { FeedbackErrors } from '@/services/feedback'
import * as S from '../styles/feedback.styled'

type Status = 'idle' | 'sending' | 'sent' | 'failed'
type Field = 'name' | 'role' | 'company' | 'quote' | 'consent'

const fieldOrder: Field[] = ['name', 'role', 'company', 'quote', 'consent']
const limits = {
  name: [2, 120],
  role: [2, 120],
  company: [2, 120],
  quote: [20, 1000],
} as const
const fieldLabels = {
  name: 'Your name',
  role: 'Your role',
  company: 'Your company',
  quote: 'Your feedback',
} as const

const ratingOptions = [
  { value: '', label: 'No rating' },
  ...[5, 4, 3, 2, 1].map((value) => ({
    value: String(value),
    label: `${value} of 5`,
  })),
]

function validate(data: FormData): FeedbackErrors {
  const errors: FeedbackErrors = {}
  const text = (key: string) => String(data.get(key) ?? '').trim()

  for (const field of ['name', 'role', 'company', 'quote'] as const) {
    const value = text(field)
    const [min, max] = limits[field]
    if (value.length < min || value.length > max) {
      errors[field] =
        `${fieldLabels[field]} must be between ${min} and ${max} characters.`
    }
  }
  if (data.get('consent') !== 'on') {
    errors.consent = 'Please give permission to publish your feedback.'
  }
  return errors
}

function FieldError({ id, children }: { id: string; children: string }) {
  return (
    <S.ErrorText id={id} role="alert">
      <AlertCircle size={14} strokeWidth={2.25} aria-hidden="true" />
      {children}
    </S.ErrorText>
  )
}

export function FeedbackForm({ onClose }: { onClose: () => void }) {
  const [errors, setErrors] = useState<FeedbackErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState('')
  const successRef = useRef<HTMLDivElement>(null)
  const failureRef = useRef<HTMLDivElement>(null)
  const submittingRef = useRef(false)

  const describedBy = (field: Field) =>
    errors[field] ? `feedback-${field}-error` : undefined

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current) return

    const form = event.currentTarget
    const data = new FormData(form)

    // Bots fill the hidden field: pretend success and do nothing.
    if (String(data.get('website') ?? '').trim()) {
      setErrors({})
      setStatus('sent')
      return
    }

    const found = validate(data)
    setErrors(found)
    const firstInvalid = fieldOrder.find((key) => found[key])
    if (firstInvalid) {
      const element = form.elements.namedItem(firstInvalid)
      if (element instanceof HTMLElement) element.focus()
      return
    }

    submittingRef.current = true
    setFailure('')
    setStatus('sending')
    const value = (key: string) => String(data.get(key) ?? '').trim()
    const ratingValue = value('rating')

    const result = await submitTestimonial({
      name: value('name'),
      role: value('role'),
      company: value('company'),
      quote: value('quote'),
      rating: ratingValue ? Number(ratingValue) : null,
      consent: true,
    })

    submittingRef.current = false
    if (!result.ok) {
      setErrors(result.errors)
      setFailure(result.message)
      setStatus('failed')
      requestAnimationFrame(() => failureRef.current?.focus())
      return
    }

    setStatus('sent')
    requestAnimationFrame(() => successRef.current?.focus())
  }

  if (status === 'sent') {
    return (
      <S.DialogContent>
        <S.PanelFocus ref={successRef} tabIndex={-1}>
          <StatePanel
            tone="success"
            headingLevel={2}
            title="Thank you."
            description="Your feedback is with us for review. We may edit it for clarity or translate it to English before publishing."
            actions={
              <S.Submit type="button" onClick={onClose}>
                <X size={18} strokeWidth={2} aria-hidden="true" />
                Close
              </S.Submit>
            }
          />
        </S.PanelFocus>
      </S.DialogContent>
    )
  }

  return (
    <S.DialogContent>
      <S.Form onSubmit={onSubmit} noValidate>
        <S.DialogLead>
          Tell us about your experience. We review every submission and publish
          only with your permission.
        </S.DialogLead>
        <S.Trap aria-hidden="true">
          <label>
            Leave this field empty
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </S.Trap>

        <S.Row>
          <S.Field>
            <S.Label htmlFor="feedback-name">
              Full name
              <S.Required aria-hidden="true">*</S.Required>
            </S.Label>
            <S.Control>
              <User size={16} strokeWidth={2} aria-hidden="true" />
              <S.Input
                id="feedback-name"
                name="name"
                autoComplete="name"
                placeholder="Your full name"
                required
                $invalid={!!errors.name}
                aria-invalid={!!errors.name}
                aria-describedby={describedBy('name')}
              />
            </S.Control>
            {errors.name && (
              <FieldError id="feedback-name-error">{errors.name}</FieldError>
            )}
          </S.Field>

          <S.Field>
            <S.Label htmlFor="feedback-role">
              Role
              <S.Required aria-hidden="true">*</S.Required>
            </S.Label>
            <S.Control>
              <Briefcase size={16} strokeWidth={2} aria-hidden="true" />
              <S.Input
                id="feedback-role"
                name="role"
                autoComplete="organization-title"
                placeholder="Operations Manager"
                required
                $invalid={!!errors.role}
                aria-invalid={!!errors.role}
                aria-describedby={describedBy('role')}
              />
            </S.Control>
            {errors.role && (
              <FieldError id="feedback-role-error">{errors.role}</FieldError>
            )}
          </S.Field>
        </S.Row>

        <S.Field>
          <S.Label htmlFor="feedback-company">
            Company
            <S.Required aria-hidden="true">*</S.Required>
          </S.Label>
          <S.Control>
            <Building2 size={16} strokeWidth={2} aria-hidden="true" />
            <S.Input
              id="feedback-company"
              name="company"
              autoComplete="organization"
              placeholder="Company name"
              required
              $invalid={!!errors.company}
              aria-invalid={!!errors.company}
              aria-describedby={describedBy('company')}
            />
          </S.Control>
          {errors.company && (
            <FieldError id="feedback-company-error">{errors.company}</FieldError>
          )}
        </S.Field>

        <S.Field>
          <S.Label htmlFor="feedback-quote">
            Your feedback
            <S.Required aria-hidden="true">*</S.Required>
          </S.Label>
          <S.Control $alignTop>
            <MessageSquareQuote size={16} strokeWidth={2} aria-hidden="true" />
            <S.Textarea
              id="feedback-quote"
              name="quote"
              placeholder="What was it like working with Ordacy?"
              required
              $invalid={!!errors.quote}
              aria-invalid={!!errors.quote}
              aria-describedby={
                errors.quote
                  ? 'feedback-quote-hint feedback-quote-error'
                  : 'feedback-quote-hint'
              }
            />
          </S.Control>
          <S.Hint id="feedback-quote-hint">
            Write in your own words. We may edit for clarity or translate to
            English before publishing.
          </S.Hint>
          {errors.quote && (
            <FieldError id="feedback-quote-error">{errors.quote}</FieldError>
          )}
        </S.Field>

        <SelectField
          id="feedback-rating"
          name="rating"
          label="Rating"
          optional
          icon={Star}
          options={ratingOptions}
          defaultValue=""
        />

        <S.Field>
          <S.Consent htmlFor="feedback-consent">
            <S.ConsentBox
              id="feedback-consent"
              name="consent"
              type="checkbox"
              required
              aria-invalid={!!errors.consent}
              aria-describedby={describedBy('consent')}
            />
            <S.ConsentText>
              I give Ordacy permission to publish this feedback with my name,
              role, and company, and to edit it for clarity or translate it to
              English.
            </S.ConsentText>
          </S.Consent>
          {errors.consent && (
            <FieldError id="feedback-consent-error">
              {errors.consent}
            </FieldError>
          )}
        </S.Field>

        {status === 'failed' && (
          <S.PanelFocus ref={failureRef} tabIndex={-1}>
            <StatePanel
              tone="error"
              headingLevel={2}
              compact
              title="Your feedback was not sent."
              description={failure}
            />
          </S.PanelFocus>
        )}

        <S.Submit type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
          {status === 'sending' ? (
            <Spinner size={18} />
          ) : (
            <Send size={18} strokeWidth={2} aria-hidden="true" />
          )}
          {status === 'sending' ? 'Sending…' : 'Send feedback'}
        </S.Submit>

        <S.FinePrint>
          We review every submission; not every one is published. See the{' '}
          <Link to="/privacy-policy">privacy policy</Link> for how we handle
          your information.
        </S.FinePrint>
      </S.Form>
    </S.DialogContent>
  )
}
