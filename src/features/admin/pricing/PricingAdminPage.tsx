import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CircleAlert,
  Coins,
  CreditCard,
  Ellipsis,
  Eye,
  Info,
  Layers,
  MousePointerClick,
  Pencil,
  Plus,
  Shapes,
  Tags,
  Text,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { PlanRecord } from '@/data'
import { createId, pagesService, plansService, saveOrder } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DialogPanel, IconField } from '../components/DialogKit'
import { Dropdown } from '../components/Dropdown'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { DataIcon, IconSelect } from '../components/RecordControls'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { byOrder, lines, move, nextOrder, text } from '../format'
import { useCollection } from '../hooks/useCollection'
import * as S from './styles/pricing.styled'

const CATEGORIES = ['Websites', 'Business systems', 'Complex builds']

/** "₱10000" or "$1,00,0.5" style input becomes "₱10,000"; symbols stay put. */
const formatMoney = (raw: string) => {
  const match = raw.match(/^([^\d]*)([\d,]+(?:\.\d+)?)(.*)$/)
  if (!match) return raw
  const [, prefix, number, suffix] = match
  const [whole, decimals] = number.replace(/,/g, '').split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${prefix}${grouped}${decimals ? `.${decimals}` : ''}${suffix}`
}

type Dialog =
  | { kind: 'edit'; record: PlanRecord | null; trigger: HTMLButtonElement }
  | { kind: 'delete'; record: PlanRecord; trigger: HTMLButtonElement }
  | null

const validate = (data: FormData): FieldErrors => {
  const errors: FieldErrors = {}
  if (!text(data, 'name')) errors.name = 'Enter a plan name.'
  if (!text(data, 'positioning')) {
    errors.positioning = 'Describe who the plan is for.'
  }
  if (!text(data, 'cta')) errors.cta = 'Enter a button label.'
  if (!text(data, 'category')) {
    errors.category = 'Choose or enter a category.'
  }
  if (data.get('quoted') !== 'on') {
    if (!text(data, 'PHP')) {
      errors.PHP = 'Enter the approved PHP starting price.'
    }
    if (!text(data, 'USD')) {
      errors.USD = 'Enter the approved USD starting price.'
    }
  }
  return errors
}

export function PricingAdminPage() {
  const { items, status, refresh, mutate } = useCollection(plansService)
  const [dialog, setDialog] = useState<Dialog>(null)
  const plans = [...items].sort(byOrder)

  const save = (record: PlanRecord | null, data: FormData) => {
    const quoted = data.get('quoted') === 'on'
    const fields = {
      name: text(data, 'name'),
      category: text(data, 'category'),
      prices: quoted
        ? { PHP: null, USD: null }
        : { PHP: text(data, 'PHP'), USD: text(data, 'USD') },
      positioning: text(data, 'positioning'),
      fits: lines(text(data, 'fits')),
      cta: text(data, 'cta'),
      icon: text(data, 'icon'),
      isPublished: data.get('isPublished') === 'on',
    }
    return record
      ? mutate(
          () => plansService.update(record.id, fields),
          `${fields.name} plan saved.`,
        )
      : mutate(
          () =>
            plansService.create({
              id: createId('plan'),
              ...fields,
              ctaIcon: 'ArrowRight',
              displayOrder: nextOrder(plans),
            }),
          'Plan added.',
        )
  }

  return (
    <AdminPage
      navId="pricing"
      icon={Layers}
      actions={
        <U.PrimaryAction
          type="button"
          aria-haspopup="dialog"
          onClick={(event) =>
            setDialog({ kind: 'edit', record: null, trigger: event.currentTarget })
          }
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Add plan
        </U.PrimaryAction>
      }
    >
      {status === 'loading' && <LoadingState label="Loading plans…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}

      {status === 'ready' && plans.length === 0 && (
        <EmptyState
          icon={Layers}
          title="No plans yet."
          text="Add the first pricing plan shown on the Pricing page."
        />
      )}

      {status === 'ready' &&
        plans.map((plan, index) => (
          <PlanCard
            key={plan.id}
            plan={plan}
            canUp={index > 0}
            canDown={index < plans.length - 1}
            onMoveUp={() =>
              mutate(
                () => saveOrder(plansService, plans, move(plans, index, -1)),
                'Plan order updated.',
              )
            }
            onMoveDown={() =>
              mutate(
                () => saveOrder(plansService, plans, move(plans, index, 1)),
                'Plan order updated.',
              )
            }
            onEdit={(trigger) =>
              setDialog({ kind: 'edit', record: plan, trigger })
            }
            onDelete={(trigger) =>
              setDialog({ kind: 'delete', record: plan, trigger })
            }
          />
        ))}

      <PricingNotes />

      {dialog?.kind === 'edit' && (
        <FormDialog
          title={dialog.record ? 'Edit pricing plan' : 'Add plan'}
          submitLabel={dialog.record ? 'Save changes' : 'Add plan'}
          icon={<CreditCard size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle={
            dialog.record
              ? `Editing the ${dialog.record.name} plan`
              : 'New pricing plan'
          }
          validate={validate}
          onSave={(data) => save(dialog.record, data)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        >
          {(errors) => (
            <PlanFields record={dialog.record} errors={errors} />
          )}
        </FormDialog>
      )}

      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this plan?"
          message={`The ${dialog.record.name} plan will be permanently removed from the Pricing page.`}
          onConfirm={() =>
            mutate(
              () => plansService.remove(dialog.record.id),
              'Plan deleted.',
            )
          }
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}
    </AdminPage>
  )
}

type PlanCardProps = {
  plan: PlanRecord
  canUp: boolean
  canDown: boolean
  onMoveUp: () => void
  onMoveDown: () => void
  onEdit: (trigger: HTMLButtonElement) => void
  onDelete: (trigger: HTMLButtonElement) => void
}

/** Read-only plan card; every action lives in the dots menu. */
function PlanCard({
  plan,
  canUp,
  canDown,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
}: PlanCardProps) {
  const quoted = plan.prices.PHP === null
  const p = `plan-${plan.id}`

  return (
    <S.Card aria-labelledby={`${p}-title`}>
      <S.CardHead>
        <S.CardIcon aria-hidden="true">
          <DataIcon name={plan.icon} size={20} />
        </S.CardIcon>
        <S.CardTitle id={`${p}-title`}>{plan.name}</S.CardTitle>
        <S.PlanPill>{quoted ? 'Custom quotation' : `${plan.name} plan`}</S.PlanPill>
        <S.HeadActions>
          <RowMenu
            label={`${plan.name} plan`}
            canUp={canUp}
            canDown={canDown}
            onEdit={onEdit}
            onDelete={onDelete}
            onUp={onMoveUp}
            onDown={onMoveDown}
          />
        </S.HeadActions>
      </S.CardHead>

      {quoted ? (
        <S.QuoteNote>
          Custom quotation — no starting price is shown on the website.
        </S.QuoteNote>
      ) : (
        <S.PriceRow>
          <S.PriceBlock>
            <S.PriceLabel>Starting price (PHP)</S.PriceLabel>
            <S.PriceValue>
              {plan.prices.PHP ? formatMoney(plan.prices.PHP) : '—'}
            </S.PriceValue>
          </S.PriceBlock>
          <S.PriceBlock>
            <S.PriceLabel>Starting price (USD)</S.PriceLabel>
            <S.PriceValue>
              {plan.prices.USD ? formatMoney(plan.prices.USD) : '—'}
            </S.PriceValue>
          </S.PriceBlock>
        </S.PriceRow>
      )}

      <U.DefinitionList>
        <div>
          <dt>Who it&apos;s for</dt>
          <dd>{plan.positioning}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{plan.category}</dd>
        </div>
        <div data-wide>
          <dt>Good fit for</dt>
          <dd>{plan.fits.join(', ')}</dd>
        </div>
        <div>
          <dt>Button label</dt>
          <dd>{plan.cta}</dd>
        </div>
        <div>
          <dt>Visibility</dt>
          <dd>{plan.isPublished ? 'Published' : 'Draft'}</dd>
        </div>
      </U.DefinitionList>
    </S.Card>
  )
}

type PlanFieldsProps = {
  record: PlanRecord | null
  errors: FieldErrors
}

const categoryOptions = [
  ...CATEGORIES.map((value) => ({ value, label: value })),
  { value: 'custom', label: 'Custom category' },
]

function PlanFields({ record, errors }: PlanFieldsProps) {
  const [quoteOnly, setQuoteOnly] = useState(
    record ? record.prices.PHP === null : false,
  )
  const initialCategory = record?.category ?? 'Websites'
  const [category, setCategory] = useState(
    CATEGORIES.includes(initialCategory) ? initialCategory : 'custom',
  )
  const [custom, setCustom] = useState(
    CATEGORIES.includes(initialCategory) ? '' : initialCategory,
  )

  return (
    <D.Sections>
      <DialogPanel id="plan-panel-details" icon={CreditCard} title="Plan">
        <D.Grid>
          <IconField icon={Shapes}>
            <F.Field>
              <F.Label htmlFor="plan-icon">
                <span>
                  Plan icon
                  <F.Required aria-hidden="true">*</F.Required>
                  <F.SrOnly>required</F.SrOnly>
                </span>
              </F.Label>
              <IconSelect
                id="plan-icon"
                name="icon"
                defaultValue={record?.icon ?? 'Layers'}
              />
            </F.Field>
          </IconField>
          <IconField icon={CreditCard}>
            <TextField
              idPrefix="plan"
              name="name"
              label="Plan name"
              required
              defaultValue={record?.name}
              error={errors.name}
            />
          </IconField>
          <IconField icon={Tags}>
            <F.Field>
              <F.Label htmlFor="plan-category">
                <span>
                  Category
                  <F.Required aria-hidden="true">*</F.Required>
                  <F.SrOnly>required</F.SrOnly>
                </span>
              </F.Label>
              <Dropdown
                id="plan-category"
                value={category}
                onChange={(next) => setCategory(next)}
                options={categoryOptions}
              />
              {category === 'custom' ? (
                <>
                  <F.Input
                    id="plan-custom-category"
                    name="category"
                    value={custom}
                    placeholder="Type the new category"
                    aria-label="Custom category"
                    $invalid={!!errors.category}
                    aria-invalid={errors.category ? true : undefined}
                    onChange={(event) => setCustom(event.target.value)}
                  />
                  {errors.category ? (
                    <F.ErrorText>
                      <CircleAlert size={14} strokeWidth={2.25} aria-hidden="true" />
                      {errors.category}
                    </F.ErrorText>
                  ) : (
                    <F.Hint>
                      <span>Type the new category name.</span>
                    </F.Hint>
                  )}
                </>
              ) : (
                <input type="hidden" name="category" value={category} />
              )}
            </F.Field>
          </IconField>
          <IconField icon={Coins} wide>
            <F.Field>
              <F.Switch>
                <input
                  type="checkbox"
                  name="quoted"
                  checked={quoteOnly}
                  onChange={(event) => setQuoteOnly(event.target.checked)}
                />
                Quoted per project (no starting price shown)
              </F.Switch>
            </F.Field>
          </IconField>
          <IconField icon={Coins}>
            <TextField
              idPrefix="plan"
              name="PHP"
              label="Starting price (PHP)"
              required
              hint="Include the symbol, e.g. ₱10,000"
              defaultValue={record?.prices.PHP}
              disabled={quoteOnly}
              error={errors.PHP}
            />
          </IconField>
          <IconField icon={Coins}>
            <TextField
              idPrefix="plan"
              name="USD"
              label="Starting price (USD)"
              required
              hint="Include the symbol, e.g. $500"
              defaultValue={record?.prices.USD}
              disabled={quoteOnly}
              error={errors.USD}
            />
          </IconField>
        </D.Grid>
      </DialogPanel>

      <DialogPanel id="plan-panel-positioning" icon={Text} title="Positioning">
        <TextField
          idPrefix="plan"
          name="positioning"
          label="Who it's for"
          required
          defaultValue={record?.positioning}
          error={errors.positioning}
          wide
        />
        <TextField
          idPrefix="plan"
          name="fits"
          label="Good fit for"
          multiline
          hint="One item per line. List only approved inclusions."
          defaultValue={record?.fits.join('\n')}
        />
        <IconField icon={MousePointerClick}>
          <TextField
            idPrefix="plan"
            name="cta"
            label="Button label"
            required
            defaultValue={record?.cta}
            error={errors.cta}
          />
        </IconField>
      </DialogPanel>

      <DialogPanel id="plan-panel-visibility" icon={Eye} title="Visibility">
        <IconField icon={Eye}>
          <F.Field>
            <F.Switch>
              <input
                type="checkbox"
                name="isPublished"
                defaultChecked={record?.isPublished ?? true}
              />
              Show this plan on the website
            </F.Switch>
          </F.Field>
        </IconField>
      </DialogPanel>
    </D.Sections>
  )
}

type RowMenuProps = {
  label: string
  canUp: boolean
  canDown: boolean
  onEdit: (trigger: HTMLButtonElement) => void
  onDelete: (trigger: HTMLButtonElement) => void
  onUp: () => void
  onDown: () => void
}

/** The card's single action button; the popup carries every action. */
function RowMenu({
  label,
  canUp,
  canDown,
  onEdit,
  onDelete,
  onUp,
  onDown,
}: RowMenuProps) {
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
    const MENU_HEIGHT = 160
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
        aria-label={`More actions for the ${label}`}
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
            Edit plan
          </S.MenuItem>
          <S.MenuItem type="button" disabled={!canUp} onClick={run(onUp)}>
            <ArrowUp size={16} strokeWidth={2} aria-hidden="true" />
            Move up
          </S.MenuItem>
          <S.MenuItem type="button" disabled={!canDown} onClick={run(onDown)}>
            <ArrowDown size={16} strokeWidth={2} aria-hidden="true" />
            Move down
          </S.MenuItem>
          <S.MenuItem
            type="button"
            $danger
            onClick={() => {
              setPosition(null)
              if (buttonRef.current) onDelete(buttonRef.current)
            }}
          >
            <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
            Delete plan
          </S.MenuItem>
        </S.MenuList>
      )}
    </S.RowMenu>
  )
}

/** "How pricing works" notes, including maintenance, edited in Website Content. */
function PricingNotes() {
  const { items: pages, status } = useCollection(pagesService)
  const notes = pages
    .find((page) => page.id === 'pricing')
    ?.sections.find((section) => section.id === 'how-pricing-works')
  if (status !== 'ready' || !notes) return null

  return (
    <S.Card aria-labelledby="pricing-notes">
      <S.NotesHead>
        <S.NotesIcon aria-hidden="true">
          <Info size={18} strokeWidth={2} />
        </S.NotesIcon>
        <S.NotesText>
          <S.NotesTitle id="pricing-notes">{notes.title}</S.NotesTitle>
          <S.NotesNote>
            Shown on the Pricing page under the plans: estimates, the proposal,
            payment terms, and optional maintenance.
          </S.NotesNote>
        </S.NotesText>
      </S.NotesHead>
      <S.NotesGrid>
        {notes.items?.map((item) => (
          <S.Note key={item.title}>
            <CheckCircle2 size={18} strokeWidth={2} aria-hidden="true" />
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </S.Note>
        ))}
      </S.NotesGrid>
    </S.Card>
  )
}
