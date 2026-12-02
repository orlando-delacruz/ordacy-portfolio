import {
  ArrowRight,
  ChevronRight,
  CircleHelp,
  FilePenLine,
  FileText,
  FolderKanban,
  FolderPlus,
  Inbox,
  Layers,
  LayoutGrid,
  List,
  Mail,
  MessageSquareQuote,
  RotateCw,
  Search,
  Zap,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  faqsService,
  galleryService,
  getInquiryStats,
  inquiryStatuses,
  projectsService,
  servicesService,
  testimonialsService,
} from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ErrorState, LoadingState } from '../components/States'
import * as U from '../components/styles/admin-ui.styled'
import { formatDate } from '../format'
import type { LoadStatus } from '../hooks/useCollection'
import { inquiryStatusMeta } from '../inquiries/inquiryStatus'
import * as S from './styles/dashboard.styled'

type ContentRow = {
  label: string
  part: number
  /** Omitted for collections with no publish state (gallery). */
  all?: number
  /** Extra queue information, e.g. pending testimonials. */
  note?: string
  to: string
}

async function loadDashboard() {
  const [stats, projects, testimonials, services, faqs, gallery] =
    await Promise.all([
      getInquiryStats(),
      projectsService.list(),
      testimonialsService.list(),
      servicesService.list(),
      faqsService.list(),
      galleryService.list(),
    ])

  const content: Record<
    'projects' | 'testimonials' | 'services' | 'faqs' | 'gallery',
    ContentRow
  > = {
    projects: {
      label: 'Published projects',
      part: projects.filter((project) => project.isPublished).length,
      all: projects.length,
      to: '/admin/projects',
    },
    testimonials: {
      label: 'Approved testimonials',
      part: testimonials.filter((item) => item.status === 'approved').length,
      all: testimonials.length,
      note:
        testimonials.filter((item) => item.status === 'pending').length > 0
          ? `${testimonials.filter((item) => item.status === 'pending').length} pending`
          : undefined,
      to: '/admin/testimonials',
    },
    services: {
      label: 'Visible services',
      part: services.filter((service) => service.isPublished).length,
      all: services.length,
      to: '/admin/services',
    },
    faqs: {
      label: 'Published FAQs',
      part: faqs.filter((faq) => faq.isPublished).length,
      all: faqs.length,
      to: '/admin/faqs',
    },
    gallery: {
      label: 'Gallery images',
      part: gallery.length,
      to: '/admin/gallery',
    },
  }

  return { stats, content }
}

type DashboardData = Awaited<ReturnType<typeof loadDashboard>>

const quickActions: { label: string; to: string; icon: LucideIcon }[] = [
  { label: 'Review inquiries', to: '/admin/inquiries', icon: Inbox },
  { label: 'Add a project', to: '/admin/projects', icon: FolderPlus },
  { label: 'Edit page content', to: '/admin/content', icon: FilePenLine },
  { label: 'Update SEO', to: '/admin/seo', icon: Search },
]

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    loadDashboard().then(
      (next) => {
        if (!active) return
        setData(next)
        setStatus('ready')
      },
      () => active && setStatus('error'),
    )
    return () => {
      active = false
    }
  }, [version])

  const refresh = useCallback(() => {
    setStatus('loading')
    setVersion((value) => value + 1)
  }, [])

  return (
    <AdminPage
      navId="dashboard"
      icon={LayoutGrid}
      actions={
        <U.PrimaryAction type="button" onClick={refresh}>
          <RotateCw size={16} strokeWidth={2} aria-hidden="true" />
          Refresh
        </U.PrimaryAction>
      }
    >
      {status === 'loading' && <LoadingState label="Loading dashboard…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}
      {status === 'ready' && data && <Dashboard data={data} />}
    </AdminPage>
  )
}

function Dashboard({ data }: { data: DashboardData }) {
  const { stats, content } = data

  const cards: {
    label: string
    value: number
    status: string
    icon: LucideIcon
    to: string
  }[] = [
    {
      label: 'Projects',
      value: content.projects.part,
      status: 'Published',
      icon: FolderKanban,
      to: content.projects.to,
    },
    {
      label: 'Testimonials',
      value: content.testimonials.part,
      status: 'Approved',
      icon: MessageSquareQuote,
      to: content.testimonials.to,
    },
    {
      label: 'Services',
      value: content.services.part,
      status: 'Visible',
      icon: Layers,
      to: content.services.to,
    },
    {
      label: 'FAQs',
      value: content.faqs.part,
      status: 'Published',
      icon: CircleHelp,
      to: content.faqs.to,
    },
  ]

  return (
    <>
      <S.Stats>
        <S.FeaturedCard to="/admin/inquiries">
          <S.StatIcon $onHero>
            <Mail size={20} strokeWidth={2} aria-hidden="true" />
          </S.StatIcon>
          <S.StatBody>
            <S.StatLabel>Inquiries</S.StatLabel>
            <S.StatValue>{stats.total}</S.StatValue>
            <S.StatMeta>
              {stats.new === 0 ? 'No new inquiries' : `${stats.new} new`}
            </S.StatMeta>
          </S.StatBody>
          <S.HeroWave aria-hidden="true">
            <svg viewBox="0 0 320 48" preserveAspectRatio="none">
              <path
                d="M0 28C48 10 112 44 176 26S288 34 320 16v32H0Z"
                fill="currentColor"
                opacity="0.12"
              />
              <path
                d="M0 40C64 24 128 46 196 32s96 6 124-8v24H0Z"
                fill="currentColor"
                opacity="0.08"
              />
            </svg>
          </S.HeroWave>
        </S.FeaturedCard>

        {cards.map(({ label, value, status, icon: Icon, to }) => (
          <S.StatCard key={label} to={to}>
            <S.StatIcon>
              <Icon size={20} strokeWidth={2} aria-hidden="true" />
            </S.StatIcon>
            <S.StatBody>
              <S.StatLabel>{label}</S.StatLabel>
              <S.StatValue>{value}</S.StatValue>
              <S.StatStatus>{status}</S.StatStatus>
            </S.StatBody>
          </S.StatCard>
        ))}
      </S.Stats>

      <S.Columns>
        <S.Stack>
          <U.Panel aria-labelledby="dash-inquiries">
            <U.PanelHeader>
              <U.PanelTitle id="dash-inquiries">
                <S.PanelGlyph>
                  <Mail size={18} strokeWidth={2} aria-hidden="true" />
                </S.PanelGlyph>
                Inquiries
              </U.PanelTitle>
              <S.PanelLink to="/admin/inquiries">
                Review inquiries
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </S.PanelLink>
            </U.PanelHeader>
            <S.InboxHead>
              <S.InboxTotal>{stats.total}</S.InboxTotal>
              <S.InboxLabel>
                {stats.total === 1 ? 'inquiry' : 'inquiries'}
              </S.InboxLabel>
              <U.Badge $tone={stats.new > 0 ? 'info' : 'success'}>
                {stats.new > 0 ? `${stats.new} new` : 'All caught up'}
              </U.Badge>
            </S.InboxHead>
            {stats.total === 0 ? (
              <S.EmptySlot>
                <S.EmptyIcon aria-hidden="true">
                  <Inbox size={40} strokeWidth={1.75} />
                </S.EmptyIcon>
                <S.EmptyTitle>No inquiries yet.</S.EmptyTitle>
                <S.EmptyText>
                  Submissions from the contact form will appear here.
                </S.EmptyText>
              </S.EmptySlot>
            ) : (
              <>
                <S.Bar
                  role="img"
                  aria-label={inquiryStatuses
                    .map(
                      (status) =>
                        `${inquiryStatusMeta[status].label}: ${stats[status]}`,
                    )
                    .join(', ')}
                >
                  {inquiryStatuses.map((status) =>
                    stats[status] > 0 ? (
                      <S.BarSegment
                        key={status}
                        $tone={inquiryStatusMeta[status].tone}
                        $weight={stats[status]}
                      />
                    ) : null,
                  )}
                </S.Bar>
                <S.Legend>
                  {inquiryStatuses.map((status) => (
                    <li key={status}>
                      <S.Swatch
                        $tone={inquiryStatusMeta[status].tone}
                        aria-hidden="true"
                      />
                      <span>{inquiryStatusMeta[status].label}</span>
                      <strong>
                        {stats[status]} (
                        {Math.round((stats[status] / stats.total) * 100)}%)
                      </strong>
                    </li>
                  ))}
                </S.Legend>
              </>
            )}
          </U.Panel>

          <U.Panel aria-labelledby="dash-recent">
            <U.PanelHeader>
              <U.PanelTitle id="dash-recent">
                <S.PanelGlyph>
                  <List size={18} strokeWidth={2} aria-hidden="true" />
                </S.PanelGlyph>
                Recent inquiries
              </U.PanelTitle>
              <S.PanelLink to="/admin/inquiries">
                View all
                <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
              </S.PanelLink>
            </U.PanelHeader>
            {stats.recent.length === 0 ? (
              <S.EmptySlot>
                <S.EmptyIcon aria-hidden="true">
                  <Inbox size={40} strokeWidth={1.75} />
                </S.EmptyIcon>
                <S.EmptyTitle>No inquiries yet.</S.EmptyTitle>
                <S.EmptyText>
                  New inquiries will appear here once submitted.
                </S.EmptyText>
              </S.EmptySlot>
            ) : (
              <S.RecentTableWrap>
                <S.RecentTable>
                  <thead>
                    <tr>
                      <th scope="col">Name</th>
                      <th scope="col">Project type</th>
                      <th scope="col">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recent.map((inquiry) => (
                      <tr key={inquiry.id}>
                        <td>{inquiry.fullName}</td>
                        <td>{inquiry.projectType ?? 'Not given'}</td>
                        <td>
                          <time dateTime={inquiry.submittedAt}>
                            {formatDate(inquiry.submittedAt)}
                          </time>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </S.RecentTable>
              </S.RecentTableWrap>
            )}
          </U.Panel>
        </S.Stack>

        <S.Stack>
          <U.Panel aria-labelledby="dash-content">
            <U.PanelHeader>
              <U.PanelTitle id="dash-content">
                <S.PanelGlyph>
                  <FileText size={18} strokeWidth={2} aria-hidden="true" />
                </S.PanelGlyph>
                Website content
              </U.PanelTitle>
            </U.PanelHeader>
            <S.ContentList>
              {Object.values(content).map((item) => (
                <li key={item.label}>
                  <S.ContentRow to={item.to}>
                    <span>{item.label}</span>
                    <S.ContentValue>
                      {item.part}
                      {item.all != null ? ` of ${item.all}` : ''}
                      {item.note && <S.ContentNote>{item.note}</S.ContentNote>}
                      <S.Chevron aria-hidden="true">
                        <ChevronRight size={14} strokeWidth={2} />
                      </S.Chevron>
                    </S.ContentValue>
                  </S.ContentRow>
                </li>
              ))}
            </S.ContentList>
          </U.Panel>

          <U.Panel aria-labelledby="dash-actions">
            <U.PanelHeader>
              <U.PanelTitle id="dash-actions">
                <S.PanelGlyph>
                  <Zap size={18} strokeWidth={2} aria-hidden="true" />
                </S.PanelGlyph>
                Quick actions
              </U.PanelTitle>
            </U.PanelHeader>
            <S.Actions>
              {quickActions.map(({ label, to, icon: Icon }) => (
                <U.SecondaryButton key={to} to={to}>
                  <Icon size={16} strokeWidth={2} aria-hidden="true" />
                  {label}
                </U.SecondaryButton>
              ))}
            </S.Actions>
          </U.Panel>
        </S.Stack>
      </S.Columns>
    </>
  )
}
