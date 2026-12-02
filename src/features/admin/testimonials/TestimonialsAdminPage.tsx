import {
  Ban,
  Briefcase,
  Building2,
  CircleCheck,
  ClipboardCheck,
  Clock,
  Eye,
  ListFilter,
  MessagesSquare,
  Plus,
  Quote,
  ShieldCheck,
  Star,
  Trash2,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import type { TestimonialRecord, TestimonialStatus } from '@/data'
import { createId, saveOrder, testimonialsService } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DialogPanel, IconField } from '../components/DialogKit'
import { Dropdown } from '../components/Dropdown'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { EditDeleteButtons, OrderButtons } from '../components/RecordControls'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { Tabs } from '../components/Tabs'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { byOrder, formatDate, move, nextOrder, text } from '../format'
import { useCollection } from '../hooks/useCollection'

type Dialog =
  | { kind: 'edit'; record: TestimonialRecord | null; trigger: HTMLButtonElement }
  | { kind: 'delete'; record: TestimonialRecord; trigger: HTMLButtonElement }
  | { kind: 'reject'; record: TestimonialRecord; trigger: HTMLButtonElement }
  | null

type Filter = 'all' | TestimonialStatus

const statusMeta: Record<TestimonialStatus, { label: string; tone: U.Tone }> = {
  pending: { label: 'Pending', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
}

const ratingOptions = [
  { value: '', label: 'No rating' },
  ...[5, 4, 3, 2, 1].map((value) => ({
    value: String(value),
    label: `${value} of 5`,
  })),
]

const statusOptions = [
  { value: 'pending', label: 'Pending review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected — hidden' },
]

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('')

const validate = (data: FormData): FieldErrors => {
  const errors: FieldErrors = {}
  if (!text(data, 'name')) errors.name = "Enter the client's name."
  if (!text(data, 'role')) errors.role = 'Enter their role.'
  if (!text(data, 'company')) errors.company = 'Enter the company.'
  if (text(data, 'quote').length < 20) errors.quote = "Paste the client's words (at least 20 characters)."
  return errors
}

export function TestimonialsAdminPage() {
  const { items, status, refresh, mutate } = useCollection(testimonialsService)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [filter, setFilter] = useState<Filter | null>(null)
  const testimonials = [...items].sort(byOrder)

  const counts = {
    all: testimonials.length,
    pending: testimonials.filter((item) => item.status === 'pending').length,
    approved: testimonials.filter((item) => item.status === 'approved').length,
    rejected: testimonials.filter((item) => item.status === 'rejected').length,
  }

  // Default to the review queue once loaded; an explicit tab choice wins.
  const active: Filter = filter ?? (counts.pending > 0 ? 'pending' : 'all')
  const visible =
    active === 'all'
      ? testimonials
      : testimonials.filter((item) => item.status === active)

  const tabs = [
    { id: 'all', label: `All (${counts.all})`, icon: ListFilter },
    { id: 'pending', label: `Pending (${counts.pending})`, icon: Clock },
    { id: 'approved', label: `Approved (${counts.approved})`, icon: CircleCheck },
    { id: 'rejected', label: `Rejected (${counts.rejected})`, icon: Ban },
  ]

  const save = (record: TestimonialRecord | null, data: FormData) => {
    const name = text(data, 'name')
    const nextStatus = text(data, 'status') as TestimonialStatus
    const fields = {
      name,
      role: text(data, 'role'),
      company: text(data, 'company'),
      quote: text(data, 'quote'),
      rating: Number(text(data, 'rating')) || null,
      initials: initialsOf(name),
      status: nextStatus,
      isPublished: nextStatus === 'approved' && data.get('isPublished') === 'on',
    }
    return record
      ? mutate(() => testimonialsService.update(record.id, fields), 'Testimonial saved.')
      : mutate(
          () =>
            testimonialsService.create({
              id: createId('testimonial'),
              ...fields,
              consent: false,
              displayOrder: nextOrder(testimonials),
              createdAt: new Date().toISOString(),
            }),
          'Testimonial added.',
        )
  }

  return (
    <AdminPage
      navId="testimonials"
      actions={
        <U.PrimaryAction
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => setDialog({ kind: 'edit', record: null, trigger: event.currentTarget })}
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Add testimonial
        </U.PrimaryAction>
      }
    >
      {status === 'loading' && <LoadingState label="Loading testimonials…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}

      {status === 'ready' && testimonials.length === 0 && (
        <EmptyState
          icon={MessagesSquare}
          title="No testimonials yet."
          text="Public submissions and manually added feedback appear here for review."
        />
      )}

      {status === 'ready' && testimonials.length > 0 && (
        <Tabs
          label="Filter testimonials by status"
          tabs={tabs}
          active={active}
          onChange={(id) => setFilter(id as Filter)}
        >
          {visible.length === 0 ? (
            <EmptyState
              icon={active === 'pending' ? Clock : MessagesSquare}
              title={
                active === 'pending'
                  ? 'No pending feedback.'
                  : 'Nothing in this view.'
              }
              text="Public submissions appear here as soon as someone shares feedback."
            />
          ) : (
            <U.TableWrap>
              <U.Table>
                <thead>
                  <tr>
                    <th scope="col">Client</th>
                    <th scope="col">Quote</th>
                    <th scope="col">Status</th>
                    <th scope="col">Added</th>
                    <th scope="col">
                      <span>Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((testimonial) => {
                    const meta = statusMeta[testimonial.status]
                    const orderIndex = testimonials.findIndex(
                      (item) => item.id === testimonial.id,
                    )
                    const isPending = testimonial.status === 'pending'
                    return (
                      <tr key={testimonial.id}>
                        <td>
                          <U.CellStrong>
                            <strong>{testimonial.name}</strong>
                            <span>
                              {testimonial.role}, {testimonial.company}
                            </span>
                          </U.CellStrong>
                        </td>
                        <td data-label="Quote">
                          <U.Muted>{testimonial.quote.slice(0, 90)}{testimonial.quote.length > 90 ? '…' : ''}</U.Muted>
                        </td>
                        <td data-label="Status">
                          <U.Badges>
                            <U.Badge $tone={meta.tone}>{meta.label}</U.Badge>
                            {testimonial.isPublished && <U.Badge $tone="info">Published</U.Badge>}
                            {testimonial.consent && (
                              <U.Badge $tone="success">
                                <ShieldCheck size={12} strokeWidth={2} aria-hidden="true" />
                                Consent
                              </U.Badge>
                            )}
                          </U.Badges>
                        </td>
                        <td data-label="Added">{formatDate(testimonial.createdAt)}</td>
                        <td>
                          <U.RowActions>
                            {isPending ? (
                              <>
                                <U.IconButton
                                  type="button"
                                  aria-label={`Review testimonial from ${testimonial.name}`}
                                  aria-haspopup="dialog"
                                  onClick={(event) =>
                                    setDialog({
                                      kind: 'edit',
                                      record: testimonial,
                                      trigger: event.currentTarget,
                                    })
                                  }
                                >
                                  <ClipboardCheck size={16} strokeWidth={2} aria-hidden="true" />
                                </U.IconButton>
                                <U.IconButton
                                  type="button"
                                  $danger
                                  aria-label={`Reject testimonial from ${testimonial.name}`}
                                  aria-haspopup="dialog"
                                  onClick={(event) =>
                                    setDialog({
                                      kind: 'reject',
                                      record: testimonial,
                                      trigger: event.currentTarget,
                                    })
                                  }
                                >
                                  <Ban size={16} strokeWidth={2} aria-hidden="true" />
                                </U.IconButton>
                                <U.IconButton
                                  type="button"
                                  $danger
                                  aria-label={`Delete testimonial from ${testimonial.name}`}
                                  aria-haspopup="dialog"
                                  onClick={(event) =>
                                    setDialog({
                                      kind: 'delete',
                                      record: testimonial,
                                      trigger: event.currentTarget,
                                    })
                                  }
                                >
                                  <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
                                </U.IconButton>
                              </>
                            ) : (
                              <>
                                {testimonial.status === 'approved' && (
                                  <OrderButtons
                                    label={`testimonial from ${testimonial.name}`}
                                    index={orderIndex}
                                    count={testimonials.length}
                                    onMove={(delta) =>
                                      mutate(
                                        () =>
                                          saveOrder(
                                            testimonialsService,
                                            testimonials,
                                            move(testimonials, orderIndex, delta),
                                          ),
                                        'Testimonial order updated.',
                                      )
                                    }
                                  />
                                )}
                                <EditDeleteButtons
                                  label={`testimonial from ${testimonial.name}`}
                                  onEdit={(event) =>
                                    setDialog({
                                      kind: 'edit',
                                      record: testimonial,
                                      trigger: event.currentTarget,
                                    })
                                  }
                                  onDelete={(event) =>
                                    setDialog({
                                      kind: 'delete',
                                      record: testimonial,
                                      trigger: event.currentTarget,
                                    })
                                  }
                                />
                              </>
                            )}
                          </U.RowActions>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </U.Table>
            </U.TableWrap>
          )}
        </Tabs>
      )}

      {dialog?.kind === 'edit' && (
        <FormDialog
          title={
            dialog.record
              ? dialog.record.status === 'pending'
                ? 'Review feedback'
                : 'Edit testimonial'
              : 'Add testimonial'
          }
          submitLabel={dialog.record ? 'Save changes' : 'Add testimonial'}
          icon={<MessagesSquare size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle={
            dialog.record
              ? dialog.record.status === 'pending'
                ? `New submission from ${dialog.record.name}. Edit for clarity and English before publishing.`
                : `Editing ${dialog.record.name}'s testimonial`
              : 'New client testimonial'
          }
          validate={validate}
          onSave={(data) => save(dialog.record, data)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        >
          {(errors) => (
            <D.Sections>
              <DialogPanel id="testimonial-panel-client" icon={UserRound} title="Client">
                <D.Grid>
                  <IconField icon={UserRound}>
                    <TextField idPrefix="testimonial" name="name" label="Client name" required defaultValue={dialog.record?.name} error={errors.name} />
                  </IconField>
                  <IconField icon={Briefcase}>
                    <TextField idPrefix="testimonial" name="role" label="Role" required defaultValue={dialog.record?.role} error={errors.role} />
                  </IconField>
                  <IconField icon={Building2} wide>
                    <TextField idPrefix="testimonial" name="company" label="Company" required defaultValue={dialog.record?.company} error={errors.company} />
                  </IconField>
                </D.Grid>
                {dialog.record?.consent && (
                  <U.Badges>
                    <U.Badge $tone="success">
                      <ShieldCheck size={12} strokeWidth={2} aria-hidden="true" />
                      Consent given via the public form
                    </U.Badge>
                  </U.Badges>
                )}
              </DialogPanel>
              <DialogPanel id="testimonial-panel-quote" icon={Quote} title="Testimonial">
                <TextField
                  idPrefix="testimonial"
                  name="quote"
                  label="Quote"
                  required
                  multiline
                  rows={5}
                  softLimit={320}
                  hint="Edit for clarity and English; keep the client's meaning and never add claims."
                  defaultValue={dialog.record?.quote}
                  error={errors.quote}
                />
              </DialogPanel>
              <DialogPanel id="testimonial-panel-publishing" icon={Eye} title="Publishing">
                <D.Grid>
                  <IconField icon={Star}>
                    <F.Field>
                      <F.Label htmlFor="testimonial-rating">
                        <span>
                          Rating
                          <F.Optional>(Optional)</F.Optional>
                        </span>
                      </F.Label>
                      <Dropdown
                        id="testimonial-rating"
                        name="rating"
                        defaultValue={String(dialog.record?.rating ?? '')}
                        options={ratingOptions}
                      />
                    </F.Field>
                  </IconField>
                  <IconField icon={CircleCheck}>
                    <F.Field>
                      <F.Label htmlFor="testimonial-status">
                        <span>
                          Status
                          <F.Required aria-hidden="true">*</F.Required>
                          <F.SrOnly>required</F.SrOnly>
                        </span>
                      </F.Label>
                      <Dropdown
                        id="testimonial-status"
                        name="status"
                        defaultValue={dialog.record?.status ?? 'pending'}
                        options={statusOptions}
                      />
                    </F.Field>
                  </IconField>
                  <IconField icon={Eye} wide>
                    <F.Field>
                      <F.Switch>
                        <input
                          type="checkbox"
                          name="isPublished"
                          defaultChecked={dialog.record?.isPublished ?? false}
                        />
                        Publish on the website (approved testimonials only)
                      </F.Switch>
                    </F.Field>
                  </IconField>
                </D.Grid>
              </DialogPanel>
            </D.Sections>
          )}
        </FormDialog>
      )}

      {dialog?.kind === 'reject' && (
        <ConfirmDialog
          title="Reject this feedback?"
          message={`The testimonial from ${dialog.record.name} will stay in the admin but will not be published.`}
          confirmLabel="Reject feedback"
          onConfirm={() =>
            mutate(
              () =>
                testimonialsService.update(dialog.record.id, {
                  status: 'rejected',
                  isPublished: false,
                }),
              'Feedback rejected.',
            )
          }
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}

      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this testimonial?"
          message={`The testimonial from ${dialog.record.name} will be permanently removed.`}
          onConfirm={() => mutate(() => testimonialsService.remove(dialog.record.id), 'Testimonial deleted.')}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}
    </AdminPage>
  )
}
