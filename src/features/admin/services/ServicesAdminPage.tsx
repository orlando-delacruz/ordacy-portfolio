import {
  ArrowDown,
  ArrowUp,
  Ellipsis,
  Eye,
  Layers,
  ListChecks,
  Pencil,
  Shapes,
  Type,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ServiceRecord } from '@/data'
import { saveOrder, servicesService } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { DialogPanel, IconField } from '../components/DialogKit'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { DataIcon, IconSelect } from '../components/RecordControls'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { byOrder, lines, move, text } from '../format'
import { useCollection } from '../hooks/useCollection'
import * as S from './styles/services.styled'

type Editing = { record: ServiceRecord; trigger: HTMLButtonElement } | null

type RowMenuProps = {
  label: string
  canUp: boolean
  canDown: boolean
  onEdit: (trigger: HTMLButtonElement) => void
  onUp: () => void
  onDown: () => void
}

/** The row's single action button; the popup carries edit and ordering. */
function RowMenu({ label, canUp, canDown, onEdit, onUp, onDown }: RowMenuProps) {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  )
  const open = position !== null
  const rootRef = useRef<HTMLSpanElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const close = () => setPosition(null)
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', close)
    }
  }, [open])

  const toggle = () => {
    if (open) {
      setPosition(null)
      return
    }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    // Right-align under the trigger, flipping above near the viewport bottom.
    const MENU_WIDTH = 176
    const MENU_HEIGHT = 128
    const top =
      rect.bottom + 4 + MENU_HEIGHT > window.innerHeight
        ? rect.top - MENU_HEIGHT - 4
        : rect.bottom + 4
    setPosition({ top, left: Math.max(8, rect.right - MENU_WIDTH) })
  }

  const run = (action: () => void) => () => {
    setPosition(null)
    action()
  }

  return (
    <S.RowMenu ref={rootRef}>
      <U.IconButton
        ref={buttonRef}
        type="button"
        aria-label={`More actions for ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
      >
        <Ellipsis size={16} strokeWidth={2} aria-hidden="true" />
      </U.IconButton>
      {open && (
        <S.MenuList $top={position.top} $left={position.left}>
          <S.MenuItem
            type="button"
            onClick={() => {
              setPosition(null)
              if (buttonRef.current) onEdit(buttonRef.current)
            }}
          >
            <Pencil size={16} strokeWidth={2} aria-hidden="true" />
            Edit service
          </S.MenuItem>
          <S.MenuItem type="button" disabled={!canUp} onClick={run(onUp)}>
            <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
            Move up
          </S.MenuItem>
          <S.MenuItem type="button" disabled={!canDown} onClick={run(onDown)}>
            <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
            Move down
          </S.MenuItem>
        </S.MenuList>
      )}
    </S.RowMenu>
  )
}

const validate = (data: FormData): FieldErrors => {
  const errors: FieldErrors = {}
  if (!text(data, 'title')) errors.title = 'Enter a service title.'
  if (!text(data, 'problem')) errors.problem = 'Describe the problem this service addresses.'
  if (lines(text(data, 'capabilities')).length === 0) errors.capabilities = 'List at least one capability.'
  if (text(data, 'description').length < 20) {
    errors.description = 'Write at least 20 characters.'
  }
  return errors
}

export function ServicesAdminPage() {
  const { items, status, refresh, mutate } = useCollection(servicesService)
  const [editing, setEditing] = useState<Editing>(null)
  const services = [...items].sort(byOrder)

  const reorder = (index: number, delta: number) =>
    mutate(
      () => saveOrder(servicesService, services, move(services, index, delta)),
      'Service order updated.',
    )

  const toggle = (service: ServiceRecord) =>
    mutate(
      () => servicesService.update(service.id, { isPublished: !service.isPublished }),
      service.isPublished ? `${service.title} hidden.` : `${service.title} is visible.`,
    )

  return (
    <AdminPage navId="services">
      {status === 'loading' && <LoadingState label="Loading services…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}
      {status === 'ready' && services.length === 0 && (
        <EmptyState icon={Layers} title="No services." text="Services from the data layer appear here." />
      )}
      {status === 'ready' && services.length > 0 && (
        <U.RecordList>
          {services.map((service, index) => {
            return (
              <S.Row
                key={service.id}
                $hidden={!service.isPublished}
                onClick={(event) => {
                  // Focus returns to the row menu after the dialog closes.
                  const trigger =
                    event.currentTarget.querySelector<HTMLButtonElement>(
                      'button[aria-haspopup="menu"]',
                    )
                  if (trigger) {
                    setEditing({ record: service, trigger })
                  }
                }}
              >
                <U.RecordIcon aria-hidden="true">
                  <DataIcon name={service.icon} />
                </U.RecordIcon>
                <U.RecordBody>
                  <h3>{service.title}</h3>
                  {!service.isPublished && (
                    <U.Badges>
                      <U.Badge $tone="neutral">Hidden</U.Badge>
                    </U.Badges>
                  )}
                </U.RecordBody>
                <S.Actions onClick={(event) => event.stopPropagation()}>
                  <F.Switch>
                    <input
                      type="checkbox"
                      checked={service.isPublished}
                      onChange={() => toggle(service)}
                      aria-label={`Show ${service.title} on the site`}
                    />
                    <span aria-hidden="true">Visible</span>
                  </F.Switch>
                  <RowMenu
                    label={service.title}
                    canUp={index > 0}
                    canDown={index < services.length - 1}
                    onEdit={(trigger) =>
                      setEditing({ record: service, trigger })
                    }
                    onUp={() => reorder(index, -1)}
                    onDown={() => reorder(index, 1)}
                  />
                </S.Actions>
              </S.Row>
            )
          })}
        </U.RecordList>
      )}

      {editing && (
        <FormDialog
          title="Edit service"
          icon={<Layers size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle={`Editing ${editing.record.title}`}
          validate={validate}
          onClose={() => setEditing(null)}
          returnFocusTo={editing.trigger}
          onSave={(data) =>
            mutate(
              () =>
                servicesService.update(editing.record.id, {
                  title: text(data, 'title'),
                  description: text(data, 'description'),
                  problem: text(data, 'problem'),
                  capabilities: lines(text(data, 'capabilities')),
                  useCases: lines(text(data, 'useCases')),
                  audience: text(data, 'audience'),
                  icon: text(data, 'icon'),
                  isPublished: data.get('isPublished') === 'on',
                }),
              'Service saved.',
            )
          }
        >
          {(errors) => (
            <D.Sections>
              <DialogPanel id="service-panel-content" icon={Layers} title="Service">
                <IconField icon={Type}>
                  <TextField idPrefix="service" name="title" label="Title" required defaultValue={editing.record.title} error={errors.title} />
                </IconField>
                <TextField
                  idPrefix="service"
                  name="description"
                  label="Description"
                  required
                  multiline
                  softLimit={160}
                  hint="One or two sentences shown under the title."
                  defaultValue={editing.record.description}
                  error={errors.description}
                />
                <TextField
                  idPrefix="service"
                  name="problem"
                  label="Problem it solves"
                  required
                  multiline
                  rows={3}
                  defaultValue={editing.record.problem}
                  error={errors.problem}
                />
              </DialogPanel>
              <DialogPanel id="service-panel-details" icon={ListChecks} title="Details">
                <D.Grid>
                  <TextField
                    idPrefix="service"
                    name="capabilities"
                    label="Capabilities"
                    required
                    multiline
                    hint="One per line. Only what Ordacy can deliver."
                    defaultValue={editing.record.capabilities.join('\n')}
                    error={errors.capabilities}
                  />
                  <TextField
                    idPrefix="service"
                    name="useCases"
                    label="Typical use cases"
                    optional
                    multiline
                    hint="One per line."
                    defaultValue={editing.record.useCases.join('\n')}
                  />
                  <TextField
                    idPrefix="service"
                    name="audience"
                    label="Who it is for"
                    defaultValue={editing.record.audience}
                    wide
                  />
                </D.Grid>
              </DialogPanel>
              <DialogPanel id="service-panel-presentation" icon={Shapes} title="Presentation">
                <D.Grid>
                  <IconField icon={Shapes}>
                    <F.Field>
                      <F.Label htmlFor="service-icon">
                        <span>
                          Icon
                          <F.Required aria-hidden="true">*</F.Required>
                          <F.SrOnly>required</F.SrOnly>
                        </span>
                      </F.Label>
                      <IconSelect id="service-icon" name="icon" defaultValue={editing.record.icon} />
                    </F.Field>
                  </IconField>
                  <IconField icon={Eye}>
                    <F.Field>
                      <F.Label as="span">Visibility</F.Label>
                      <F.Switch>
                        <input type="checkbox" name="isPublished" defaultChecked={editing.record.isPublished} />
                        Show on the public site
                      </F.Switch>
                    </F.Field>
                  </IconField>
                </D.Grid>
              </DialogPanel>
            </D.Sections>
          )}
        </FormDialog>
      )}
    </AdminPage>
  )
}
