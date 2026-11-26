import {
  Check,
  CheckCircle2,
  Ellipsis,
  Eye,
  Inbox,
  Layers,
  ListFilter,
  LoaderCircle,
  Reply,
  RotateCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { InquiryRecord, InquiryStatus } from '@/data'
import { services } from '@/data'
import {
  getInquiryStats,
  inquiriesService,
  inquiryStatuses,
  queryInquiries,
  settingsService,
} from '@/services'
import type { InquiryPage, InquiryStats } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Dropdown } from '../components/Dropdown'
import { Pagination } from '../components/Pagination'
import { EmptyState, ErrorState, TableSkeleton } from '../components/States'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { useToast } from '../components/toast-context'
import { formatDate, formatTime } from '../format'
import { useDocument } from '../hooks/useCollection'
import type { LoadStatus } from '../hooks/useCollection'
import { InquiryDetails } from './InquiryDetails'
import { inquiryStatusMeta } from './inquiryStatus'
import * as S from './styles/inquiries.styled'
import type { Accent } from './styles/inquiries.styled'

const PAGE_SIZES = [10, 15, 20] as const

const STATUS_OPTIONS = inquiryStatuses.map((value) => ({
  value,
  label: inquiryStatusMeta[value].label,
}))

const statusLook: Record<InquiryStatus, { accent: Accent; icon: LucideIcon }> =
  {
    new: { accent: 'blue', icon: Sparkles },
    'in-progress': { accent: 'amber', icon: LoaderCircle },
    completed: { accent: 'green', icon: Check },
  }

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.slice(0, 1).toUpperCase())
    .join('')

const avatarIndex = (name: string) =>
  [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4

// The contact form stores a service title; its icon identifies the type here.
const typeIconFor = (title: string | null) =>
  (title && services.find((service) => service.title === title)?.icon) || Layers

type Dialog =
  | { kind: 'details'; inquiry: InquiryRecord; trigger: HTMLElement }
  | { kind: 'delete'; inquiry: InquiryRecord; trigger: HTMLButtonElement }
  | null

export function InquiriesPage() {
  const toast = useToast()
  const { value: settings } = useDocument(settingsService)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<InquiryStatus | 'all'>('all')
  const [page, setPage] = useState(1)
  const [chosenPageSize, setChosenPageSize] = useState<number | null>(null)
  const [result, setResult] = useState<InquiryPage | null>(null)
  const [stats, setStats] = useState<InquiryStats | null>(null)
  const [loadStatus, setLoadStatus] = useState<LoadStatus>('loading')
  const [version, setVersion] = useState(0)
  const [dialog, setDialog] = useState<Dialog>(null)

  const pageSize = chosenPageSize ?? settings?.inquiriesPageSize ?? 10

  // Global counts for the stat cards; filtering the table does not re-fetch.
  useEffect(() => {
    let active = true
    getInquiryStats().then(
      (next) => active && setStats(next),
      () => {},
    )
    return () => {
      active = false
    }
  }, [version])

  useEffect(() => {
    let active = true
    queryInquiries({ search, status, page, pageSize }).then(
      (next) => {
        if (!active) return
        setResult(next)
        setLoadStatus('ready')
      },
      () => active && setLoadStatus('error'),
    )
    return () => {
      active = false
    }
  }, [search, status, page, pageSize, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])

  const refresh = () => {
    setLoadStatus('loading')
    reload()
  }

  const changeStatus = async (inquiry: InquiryRecord, next: InquiryStatus) => {
    try {
      await inquiriesService.update(inquiry.id, { status: next })
      toast.show(
        `${inquiry.fullName} marked ${inquiryStatusMeta[next].label}.`,
        'success',
      )
      reload()
      setDialog((current) =>
        current?.kind === 'details' && current.inquiry.id === inquiry.id
          ? { ...current, inquiry: { ...inquiry, status: next } }
          : current,
      )
    } catch {
      toast.show('Could not update the status. Try again.', 'error')
    }
  }

  const remove = async (inquiry: InquiryRecord) => {
    try {
      await inquiriesService.remove(inquiry.id)
      toast.show(`Inquiry from ${inquiry.fullName} deleted.`, 'success')
      reload()
      return true
    } catch {
      toast.show('Could not delete the inquiry. Try again.', 'error')
      return false
    }
  }

  const openDetails = (inquiry: InquiryRecord, trigger: HTMLElement) =>
    setDialog({ kind: 'details', inquiry, trigger })

  const openDelete = (inquiry: InquiryRecord, trigger: HTMLButtonElement) =>
    setDialog({ kind: 'delete', inquiry, trigger })

  const filtered = search.trim() !== '' || status !== 'all'

  return (
    <AdminPage
      navId="inquiries"
      actions={
        <U.PrimaryAction type="button" onClick={refresh}>
          <RotateCw size={16} strokeWidth={2} aria-hidden="true" />
          Refresh
        </U.PrimaryAction>
      }
    >
      {stats && <StatCards stats={stats} />}

      <U.Toolbar $sticky>
        <F.Search>
          <Search size={16} strokeWidth={2} aria-hidden="true" />
          <F.Input
            type="search"
            aria-label="Search by name or email"
            placeholder="Search by name or email..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
        </F.Search>
        <Dropdown
          aria-label="Filter by status"
          icon={ListFilter}
          value={status}
          onChange={(next) => {
            setStatus(next as InquiryStatus | 'all')
            setPage(1)
          }}
          options={[{ value: 'all', label: 'All statuses' }, ...STATUS_OPTIONS]}
        />
      </U.Toolbar>

      {loadStatus === 'loading' && !result && <TableSkeleton rows={6} />}
      {loadStatus === 'error' && <ErrorState onRetry={refresh} />}

      {loadStatus !== 'error' && result && result.total === 0 && (
        <EmptyState
          icon={Inbox}
          title={filtered ? 'No inquiries match.' : 'No inquiries yet.'}
          text={
            filtered
              ? 'Try another name, email, or status.'
              : 'Inquiries submitted through the contact form will appear here.'
          }
        />
      )}

      {loadStatus !== 'error' && result && result.total > 0 && (
        <>
          <U.TableWrap aria-busy={loadStatus === 'loading'}>
            <S.Table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Project type</th>
                  <th scope="col">Date</th>
                  <th scope="col">Status</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((inquiry) => {
                  const look = statusLook[inquiry.status]
                  const StatusIcon = look.icon
                  const TypeIcon = typeIconFor(inquiry.projectType)
                  return (
                    <S.Row
                      key={inquiry.id}
                      onClick={(event) => {
                        // Focus lands on the row's action button after close.
                        const trigger =
                          event.currentTarget.querySelector('button')
                        openDetails(inquiry, trigger ?? event.currentTarget)
                      }}
                    >
                      <td>
                        <S.Person>
                          <S.Avatar
                            $index={avatarIndex(inquiry.fullName)}
                            aria-hidden="true"
                          >
                            {initialsOf(inquiry.fullName)}
                          </S.Avatar>
                          <S.PersonName>{inquiry.fullName}</S.PersonName>
                        </S.Person>
                      </td>
                      <td data-label="Project">
                        {inquiry.projectType ? (
                          <S.ProjectType>
                            <TypeIcon
                              size={18}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <S.TypeText title={inquiry.projectType}>
                              {inquiry.projectType}
                            </S.TypeText>
                          </S.ProjectType>
                        ) : (
                          <U.Muted>Not given</U.Muted>
                        )}
                      </td>
                      <td data-label="Date">
                        <S.DateCell>
                          <time dateTime={inquiry.submittedAt}>
                            {formatDate(inquiry.submittedAt)}
                          </time>
                          <S.TimeText>
                            {formatTime(inquiry.submittedAt)}
                          </S.TimeText>
                        </S.DateCell>
                      </td>
                      <td data-label="Status">
                        <S.StatusPill $accent={look.accent}>
                          <StatusIcon
                            size={14}
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          {inquiryStatusMeta[inquiry.status].label}
                        </S.StatusPill>
                      </td>
                      <td onClick={(event) => event.stopPropagation()}>
                        <U.RowActions>
                          <RowMenu
                            name={inquiry.fullName}
                            email={inquiry.email}
                            onDetails={(trigger) =>
                              openDetails(inquiry, trigger)
                            }
                            onDelete={(trigger) =>
                              openDelete(inquiry, trigger)
                            }
                          />
                        </U.RowActions>
                      </td>
                    </S.Row>
                  )
                })}
              </tbody>
            </S.Table>
          </U.TableWrap>

          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            pageSize={pageSize}
            pageSizes={PAGE_SIZES}
            total={result.total}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setChosenPageSize(size)
              setPage(1)
            }}
          />
        </>
      )}

      {dialog?.kind === 'details' && (
        <InquiryDetails
          inquiry={dialog.inquiry}
          returnFocusTo={dialog.trigger}
          onClose={() => setDialog(null)}
          onStatusChange={(next) => changeStatus(dialog.inquiry, next)}
        />
      )}

      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this inquiry?"
          message={`The inquiry from ${dialog.inquiry.fullName} (${dialog.inquiry.email}) will be permanently removed. This cannot be undone.`}
          onConfirm={() => remove(dialog.inquiry)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}
    </AdminPage>
  )
}

type StatCardData = {
  label: string
  value: number
  icon: LucideIcon
  accent: Accent
}

function StatCards({ stats }: { stats: InquiryStats }) {
  const cards: StatCardData[] = [
    {
      label: 'Total Inquiries',
      value: stats.total,
      icon: Inbox,
      accent: 'teal',
    },
    { label: 'New', value: stats.new, icon: Sparkles, accent: 'blue' },
    {
      label: 'In Progress',
      value: stats['in-progress'],
      icon: LoaderCircle,
      accent: 'amber',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      accent: 'green',
    },
  ]

  return (
    <S.Stats>
      {cards.map(({ label, value, icon: Icon, accent }) => (
        <S.StatCard key={label} $accent={accent}>
          <S.StatIcon $accent={accent}>
            <Icon size={24} strokeWidth={2} aria-hidden="true" />
          </S.StatIcon>
          <S.StatBody>
            <S.StatLabel>{label}</S.StatLabel>
            <S.StatValue>{value}</S.StatValue>
          </S.StatBody>
          <S.StatWave $accent={accent} aria-hidden="true">
            <svg viewBox="0 0 320 48" preserveAspectRatio="none">
              <path
                d="M0 28C48 10 112 44 176 26S288 34 320 16v32H0Z"
                fill="currentColor"
                opacity="0.1"
              />
              <path
                d="M0 40C64 24 128 46 196 32s96 6 124-8v24H0Z"
                fill="currentColor"
                opacity="0.07"
              />
            </svg>
          </S.StatWave>
        </S.StatCard>
      ))}
    </S.Stats>
  )
}

type RowMenuProps = {
  name: string
  email: string
  onDetails: (trigger: HTMLButtonElement) => void
  onDelete: (trigger: HTMLButtonElement) => void
}

/** The row's single action button; the popup carries every action. */
function RowMenu({ name, email, onDetails, onDelete }: RowMenuProps) {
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
    window.addEventListener('scroll', close, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', close, true)
    }
  }, [open])

  const toggle = () => {
    if (open) {
      setPosition(null)
      return
    }
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) return
    // Right-align under the trigger, flipping above when the menu would leave
    // the viewport (menu height is fixed by its two items).
    const MENU_WIDTH = 176
    const MENU_HEIGHT = 96
    const top =
      rect.bottom + 4 + MENU_HEIGHT > window.innerHeight
        ? rect.top - MENU_HEIGHT - 4
        : rect.bottom + 4
    setPosition({ top, left: Math.max(8, rect.right - MENU_WIDTH) })
  }

  return (
    <S.RowMenu ref={rootRef}>
      <U.IconButton
        ref={buttonRef}
        type="button"
        aria-label={`More actions for the inquiry from ${name}`}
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
              if (buttonRef.current) onDetails(buttonRef.current)
            }}
          >
            <Eye size={16} strokeWidth={2} aria-hidden="true" />
            View details
          </S.MenuItem>
          <S.MenuLink
            href={`mailto:${email}`}
            onClick={() => setPosition(null)}
          >
            <Reply size={16} strokeWidth={2} aria-hidden="true" />
            Reply by email
          </S.MenuLink>
          <S.MenuItem
            type="button"
            $danger
            onClick={() => {
              setPosition(null)
              if (buttonRef.current) onDelete(buttonRef.current)
            }}
          >
            <Trash2 size={16} strokeWidth={2} aria-hidden="true" />
            Delete inquiry
          </S.MenuItem>
        </S.MenuList>
      )}
    </S.RowMenu>
  )
}

