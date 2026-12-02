import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CircleHelp,
  Ellipsis,
  Eye,
  EyeOff,
  Headphones,
  Home,
  Layers,
  LayoutGrid,
  List,
  ListFilter,
  Pencil,
  Play,
  Plus,
  Search,
  Shapes,
  ShieldCheck,
  Tag,
  Trash2,
  Wallet,
  Workflow,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { FaqRecord } from '@/data'
import { createId, faqsService, saveOrder } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DialogPanel, IconField } from '../components/DialogKit'
import { Dropdown } from '../components/Dropdown'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { Pagination } from '../components/Pagination'
import { DataIcon, IconSelect } from '../components/RecordControls'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { byOrder, move, nextOrder, text } from '../format'
import { useCollection } from '../hooks/useCollection'
import * as S from './styles/faqs.styled'

const PAGE_SIZES = [5, 10] as const

type Dialog =
  | { kind: 'edit'; record: FaqRecord | null; trigger: HTMLButtonElement }
  | { kind: 'delete'; record: FaqRecord; trigger: HTMLButtonElement }
  | { kind: 'bulk-delete'; ids: string[]; trigger: HTMLButtonElement }
  | null

const categoryIcons: Record<string, LucideIcon> = {
  Services: Layers,
  Pricing: Wallet,
  Process: Workflow,
  Ownership: ShieldCheck,
  Support: Headphones,
  Basics: BookOpen,
}

/** Reference pill logic: featured replaces the pricing-page pill. */
function pillsFor(faq: FaqRecord): { label: string; icon: LucideIcon }[] {
  const category = {
    label: faq.category,
    icon: categoryIcons[faq.category] ?? Tag,
  }
  if (faq.featured) return [{ label: 'Homepage', icon: Home }, category]
  if (faq.pricingPage && faq.category !== 'Pricing') {
    return [{ label: 'Pricing', icon: Wallet }, category]
  }
  return [category]
}

const validate = (data: FormData): FieldErrors => {
  const errors: FieldErrors = {}
  if (!text(data, 'category')) errors.category = 'Choose or type a category.'
  if (text(data, 'question').length < 5) errors.question = 'Enter the question.'
  if (text(data, 'answer').length < 10) {
    errors.answer = 'Write an answer (at least 10 characters).'
  }
  return errors
}

export function FaqsAdminPage() {
  const { items, status, refresh, mutate } = useCollection(faqsService)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'published' | 'draft'
  >('all')
  const [view, setView] = useState<'list' | 'grid'>('list')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<Set<string>>(new Set())

  const faqs = [...items].sort(byOrder)
  const categories = [...new Set(faqs.map((faq) => faq.category))]
  const featuredCount = faqs.filter(
    (faq) => faq.featured && faq.isPublished,
  ).length

  const query = search.trim().toLowerCase()
  const filtered = faqs.filter((faq) => {
    const matchesSearch =
      query === '' ||
      `${faq.question} ${faq.answer}`.toLowerCase().includes(query)
    const matchesCategory = category === 'all' || faq.category === category
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'published' ? faq.isPublished : !faq.isPublished)
    return matchesSearch && matchesCategory && matchesStatus
  })

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pageCount)
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize)

  const selectedFaqs = filtered.filter((faq) => selected.has(faq.id))
  const allVisibleSelected =
    visible.length > 0 && visible.every((faq) => selected.has(faq.id))
  const publishDisabled =
    selectedFaqs.length === 0 ||
    selectedFaqs.every((faq) => faq.isPublished)
  const unpublishDisabled =
    selectedFaqs.length === 0 ||
    selectedFaqs.every((faq) => !faq.isPublished)

  const toggleSelected = (id: string) =>
    setSelected((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const toggleAllVisible = () =>
    setSelected((previous) => {
      const next = new Set(previous)
      if (allVisibleSelected) visible.forEach((faq) => next.delete(faq.id))
      else visible.forEach((faq) => next.add(faq.id))
      return next
    })

  const save = (record: FaqRecord | null, data: FormData) => {
    const fields = {
      question: text(data, 'question'),
      category: text(data, 'category') || 'General',
      answer: text(data, 'answer'),
      icon: text(data, 'icon'),
      featured: data.get('featured') === 'on',
      pricingPage: data.get('pricingPage') === 'on',
      isPublished: data.get('isPublished') === 'on',
    }
    return record
      ? mutate(() => faqsService.update(record.id, fields), 'FAQ saved.')
      : mutate(
          () =>
            faqsService.create({
              id: createId('faq'),
              ...fields,
              displayOrder: nextOrder(faqs),
            }),
          'FAQ added.',
        )
  }

  const togglePublished = (faq: FaqRecord) =>
    mutate(
      () => faqsService.update(faq.id, { isPublished: !faq.isPublished }),
      faq.isPublished ? 'FAQ hidden.' : 'FAQ published.',
    )

  const bulkPublish = (next: boolean) => {
    const targets = selectedFaqs.filter((faq) => faq.isPublished !== next)
    if (targets.length === 0) return
    void mutate(
      async () => {
        for (const faq of targets) {
          await faqsService.update(faq.id, { isPublished: next })
        }
      },
      `${targets.length} FAQ${targets.length === 1 ? '' : 's'} ${
        next ? 'published' : 'unpublished'
      }.`,
    ).then((saved) => {
      if (saved) setSelected(new Set())
    })
  }

  const bulkDelete = (ids: string[]) =>
    mutate(
      async () => {
        for (const id of ids) await faqsService.remove(id)
      },
      `${ids.length} FAQ${ids.length === 1 ? '' : 's'} deleted.`,
    ).then((saved) => {
      if (saved) setSelected(new Set())
      return saved
    })

  const moveFaq = (index: number, delta: number) =>
    mutate(
      () => saveOrder(faqsService, faqs, move(faqs, index, delta)),
      'FAQ order updated.',
    )

  return (
    <AdminPage
      navId="faqs"
      icon={CircleHelp}
      actions={
        <U.PrimaryAction
          type="button"
          aria-haspopup="dialog"
          onClick={(event) =>
            setDialog({ kind: 'edit', record: null, trigger: event.currentTarget })
          }
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Add FAQ
        </U.PrimaryAction>
      }
    >
      <S.Banner aria-labelledby="faq-manage">
        <S.BannerHead>
          <Layers size={20} strokeWidth={2} aria-hidden="true" />
          <S.BannerText>
            <S.BannerTitle id="faq-manage">
              Manage frequently asked questions
            </S.BannerTitle>
            <S.BannerNote>
              Create, update, and organize questions to help visitors quickly
              find answers about your services, process, pricing, and more.
            </S.BannerNote>
          </S.BannerText>
        </S.BannerHead>
        <S.BannerWave aria-hidden="true">
          <svg viewBox="0 0 600 120" preserveAspectRatio="none">
            <path
              d="M0 90C120 40 220 130 340 80S520 100 600 40v80H0Z"
              fill="currentColor"
              opacity="0.18"
            />
            <path
              d="M0 110C140 70 260 120 380 92S540 96 600 70v50H0Z"
              fill="currentColor"
              opacity="0.12"
            />
          </svg>
        </S.BannerWave>
      </S.Banner>

      {featuredCount > 5 && (
        <U.Notice $tone="warning">
          <CircleHelp size={16} strokeWidth={2} aria-hidden="true" />
          <span>
            {featuredCount} FAQs are marked for the homepage. The homepage
            section is designed for five.
          </span>
        </U.Notice>
      )}

      {status === 'loading' && <LoadingState label="Loading FAQs…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}

      {status === 'ready' && faqs.length === 0 && (
        <EmptyState
          icon={CircleHelp}
          title="No FAQs yet."
          text="Add the first question visitors ask before they get in touch."
        />
      )}

      {status === 'ready' && faqs.length > 0 && (
        <>
          <S.Toolbar>
            <F.Search>
              <Search size={16} strokeWidth={2} aria-hidden="true" />
              <F.Input
                type="search"
                aria-label="Search questions"
                placeholder="Search question or keyword..."
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value)
                  setPage(1)
                }}
              />
            </F.Search>
            <Dropdown
              aria-label="Filter by category"
              icon={ListFilter}
              value={category}
              onChange={(next) => {
                setCategory(next)
                setPage(1)
              }}
              options={[
                { value: 'all', label: 'All categories' },
                ...categories.map((value) => ({ value, label: value })),
              ]}
            />
            <Dropdown
              aria-label="Filter by status"
              icon={ListFilter}
              value={statusFilter}
              onChange={(next) => {
                setStatusFilter(next as 'all' | 'published' | 'draft')
                setPage(1)
              }}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
            <S.ViewToggle role="group" aria-label="Layout">
              <S.ViewButton
                type="button"
                $active={view === 'grid'}
                aria-label="Grid view"
                aria-pressed={view === 'grid'}
                onClick={() => setView('grid')}
              >
                <LayoutGrid size={16} strokeWidth={2} aria-hidden="true" />
              </S.ViewButton>
              <S.ViewButton
                type="button"
                $active={view === 'list'}
                aria-label="List view"
                aria-pressed={view === 'list'}
                onClick={() => setView('list')}
              >
                <List size={16} strokeWidth={2} aria-hidden="true" />
              </S.ViewButton>
            </S.ViewToggle>
          </S.Toolbar>

          <S.BulkBar>
            <S.Select
              aria-label="Select all FAQs"
              checked={allVisibleSelected}
              onChange={toggleAllVisible}
            />
            <S.BulkCount aria-live="polite">
              {selectedFaqs.length} selected
            </S.BulkCount>
            <S.BulkButton
              type="button"
              disabled={publishDisabled}
              onClick={() => bulkPublish(true)}
            >
              <Play size={16} strokeWidth={2} aria-hidden="true" />
              Publish
            </S.BulkButton>
            <S.BulkButton
              type="button"
              disabled={unpublishDisabled}
              onClick={() => bulkPublish(false)}
            >
              <EyeOff size={16} strokeWidth={2} aria-hidden="true" />
              Unpublish
            </S.BulkButton>
            <S.BulkButton
              type="button"
              $danger
              disabled={selectedFaqs.length === 0}
              onClick={(event) =>
                setDialog({
                  kind: 'bulk-delete',
                  ids: selectedFaqs.map((faq) => faq.id),
                  trigger: event.currentTarget,
                })
              }
            >
              <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
              Delete
            </S.BulkButton>
          </S.BulkBar>

          {filtered.length === 0 && (
            <EmptyState
              icon={CircleHelp}
              title="No FAQs match."
              text="Try another search, category, or status."
            />
          )}

          {filtered.length > 0 && view === 'list' && (
            <U.TableWrap>
              <S.Table>
                <thead>
                  <tr>
                    <th scope="col" />
                    <th scope="col">Question &amp; answer</th>
                    <th scope="col">Categories</th>
                    <th scope="col">Status</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((faq) => {
                    const index = faqs.findIndex((entry) => entry.id === faq.id)
                    return (
                      <S.Row
                        key={faq.id}
                        onClick={(event) => {
                          // Focus returns to the row menu after the dialog closes.
                          const trigger =
                            event.currentTarget.querySelector<HTMLButtonElement>(
                              'button[aria-haspopup="menu"]',
                            )
                          if (trigger) {
                            setDialog({ kind: 'edit', record: faq, trigger })
                          }
                        }}
                      >
                        <td onClick={(event) => event.stopPropagation()}>
                          <S.Select
                            aria-label={`Select ${faq.question}`}
                            checked={selected.has(faq.id)}
                            onChange={() => toggleSelected(faq.id)}
                          />
                        </td>
                        <td>
                          <S.QuestionCell>
                            <S.QuestionIcon aria-hidden="true">
                              <DataIcon name={faq.icon} size={18} />
                            </S.QuestionIcon>
                            <S.QuestionText>{faq.question}</S.QuestionText>
                          </S.QuestionCell>
                        </td>
                        <td data-label="Categories">
                          <FaqPills faq={faq} />
                        </td>
                        <td
                          data-label="Status"
                          onClick={(event) => event.stopPropagation()}
                        >
                          <PublishToggle
                            faq={faq}
                            onToggle={() => togglePublished(faq)}
                          />
                        </td>
                        <td onClick={(event) => event.stopPropagation()}>
                          <U.RowActions>
                            <RowMenu
                              label={faq.question}
                              canUp={index > 0}
                              canDown={index < faqs.length - 1}
                              onEdit={(trigger) =>
                                setDialog({
                                  kind: 'edit',
                                  record: faq,
                                  trigger,
                                })
                              }
                              onDelete={(trigger) =>
                                setDialog({
                                  kind: 'delete',
                                  record: faq,
                                  trigger,
                                })
                              }
                              onUp={() => moveFaq(index, -1)}
                              onDown={() => moveFaq(index, 1)}
                            />
                          </U.RowActions>
                        </td>
                      </S.Row>
                    )
                  })}
                </tbody>
              </S.Table>
            </U.TableWrap>
          )}

          {filtered.length > 0 && view === 'grid' && (
            <S.Grid>
              {visible.map((faq) => {
                const index = faqs.findIndex((entry) => entry.id === faq.id)
                return (
                  <S.Card key={faq.id}>
                    <S.CardHead>
                      <S.Select
                        aria-label={`Select ${faq.question}`}
                        checked={selected.has(faq.id)}
                        onChange={() => toggleSelected(faq.id)}
                      />
                      <S.QuestionIcon aria-hidden="true">
                        <DataIcon name={faq.icon} size={18} />
                      </S.QuestionIcon>
                      <S.CardActions>
                        <RowMenu
                          label={faq.question}
                          canUp={index > 0}
                          canDown={index < faqs.length - 1}
                          onEdit={(trigger) =>
                            setDialog({ kind: 'edit', record: faq, trigger })
                          }
                          onDelete={(trigger) =>
                            setDialog({ kind: 'delete', record: faq, trigger })
                          }
                          onUp={() => moveFaq(index, -1)}
                          onDown={() => moveFaq(index, 1)}
                        />
                      </S.CardActions>
                    </S.CardHead>
                    <S.CardQuestion>{faq.question}</S.CardQuestion>
                    <FaqPills faq={faq} />
                    <PublishToggle
                      faq={faq}
                      onToggle={() => togglePublished(faq)}
                    />
                  </S.Card>
                )
              })}
            </S.Grid>
          )}

          {filtered.length > 0 && (
            <Pagination
              page={current}
              pageCount={pageCount}
              pageSize={pageSize}
              pageSizes={PAGE_SIZES}
              total={filtered.length}
              noun="FAQs"
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          )}
        </>
      )}

      {dialog?.kind === 'edit' && (
        <FormDialog
          title={dialog.record ? 'Edit FAQ' : 'Add FAQ'}
          submitLabel={dialog.record ? 'Save changes' : 'Add FAQ'}
          icon={<CircleHelp size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle={
            dialog.record
              ? 'Update the question and placement'
              : 'New question for the public FAQ list'
          }
          validate={validate}
          onSave={(data) => save(dialog.record, data)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        >
          {(errors) => (
            <D.Sections>
              <DialogPanel id="faq-panel-content" icon={CircleHelp} title="Question">
                <IconField icon={CircleHelp}>
                  <TextField
                    idPrefix="faq"
                    name="question"
                    label="Question"
                    required
                    defaultValue={dialog.record?.question}
                    error={errors.question}
                  />
                </IconField>
                <TextField
                  idPrefix="faq"
                  name="answer"
                  label="Answer"
                  required
                  multiline
                  rows={5}
                  defaultValue={dialog.record?.answer}
                  error={errors.answer}
                />
              </DialogPanel>
              <DialogPanel id="faq-panel-placement" icon={LayoutGrid} title="Placement">
                <D.Grid>
                  <IconField icon={Tag}>
                    <F.Field>
                      <TextField
                        idPrefix="faq"
                        name="category"
                        label="Category"
                        required
                        hint="Groups the question in the full FAQ list."
                        defaultValue={dialog.record?.category}
                        error={errors.category}
                        list="faq-categories"
                      />
                      <datalist id="faq-categories">
                        {categories.map((value) => (
                          <option key={value} value={value} />
                        ))}
                      </datalist>
                    </F.Field>
                  </IconField>
                  <IconField icon={Shapes}>
                    <F.Field>
                      <F.Label htmlFor="faq-icon">
                        <span>
                          Icon
                          <F.Required aria-hidden="true">*</F.Required>
                          <F.SrOnly>required</F.SrOnly>
                        </span>
                      </F.Label>
                      <IconSelect
                        id="faq-icon"
                        name="icon"
                        defaultValue={dialog.record?.icon ?? 'CircleHelp'}
                      />
                    </F.Field>
                  </IconField>
                  <IconField icon={Eye}>
                    <F.Field>
                      <F.Label as="span">Where it appears</F.Label>
                      <F.Switch>
                        <input
                          type="checkbox"
                          name="isPublished"
                          defaultChecked={dialog.record?.isPublished ?? true}
                        />
                        Published
                      </F.Switch>
                      <F.Switch>
                        <input
                          type="checkbox"
                          name="featured"
                          defaultChecked={dialog.record?.featured ?? false}
                        />
                        Homepage FAQ section
                      </F.Switch>
                      <F.Switch>
                        <input
                          type="checkbox"
                          name="pricingPage"
                          defaultChecked={dialog.record?.pricingPage ?? false}
                        />
                        Pricing page FAQ
                      </F.Switch>
                    </F.Field>
                  </IconField>
                </D.Grid>
              </DialogPanel>
            </D.Sections>
          )}
        </FormDialog>
      )}

      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this FAQ?"
          message={`"${dialog.record.question}" will be permanently removed.`}
          onConfirm={() =>
            mutate(
              () => faqsService.remove(dialog.record.id),
              'FAQ deleted.',
            )
          }
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}

      {dialog?.kind === 'bulk-delete' && (
        <ConfirmDialog
          title="Delete selected FAQs?"
          message={`${dialog.ids.length} FAQ${
            dialog.ids.length === 1 ? '' : 's'
          } will be permanently removed.`}
          onConfirm={() => bulkDelete(dialog.ids)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}
    </AdminPage>
  )
}

function FaqPills({ faq }: { faq: FaqRecord }) {
  return (
    <S.Pills>
      {pillsFor(faq).map(({ label, icon: Icon }) => (
        <S.Pill key={label}>
          <Icon size={14} strokeWidth={2} aria-hidden="true" />
          {label}
        </S.Pill>
      ))}
    </S.Pills>
  )
}

type PublishToggleProps = {
  faq: FaqRecord
  onToggle: () => void
}

function PublishToggle({ faq, onToggle }: PublishToggleProps) {
  return (
    <S.Toggle>
      <F.Switch>
        <input
          type="checkbox"
          checked={faq.isPublished}
          aria-label={`Publish "${faq.question}"`}
          onChange={onToggle}
        />
        <span aria-hidden="true">
          {faq.isPublished ? 'Published' : 'Draft'}
        </span>
      </F.Switch>
    </S.Toggle>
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

/** The row's single action button; the popup carries every action. */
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
        aria-label={`More actions for "${label}"`}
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
            Edit FAQ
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
            Delete FAQ
          </S.MenuItem>
        </S.MenuList>
      )}
    </S.RowMenu>
  )
}
