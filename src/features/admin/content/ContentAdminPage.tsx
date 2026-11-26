import {
  Award,
  Briefcase,
  CircleHelp,
  ClipboardCheck,
  Compass,
  ExternalLink,
  FileQuestion,
  FileText,
  FolderKanban,
  GraduationCap,
  Home,
  Inbox,
  Info,
  Layers,
  ListChecks,
  Mail,
  Megaphone,
  MessageSquareQuote,
  PanelBottom,
  Phone,
  RotateCcw,
  Route,
  Save,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  Workflow,
  Wrench,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type {
  ContentItem,
  PageCtaAction,
  PageRecord,
  PageSectionRecord,
  SiteRecord,
} from '@/data'
import { iconNames } from '@/data'
import { pagesService, siteService } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { IconSelect } from '../components/RecordControls'
import { ErrorState, LoadingState } from '../components/States'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { lines, text } from '../format'
import { useCollection, useDocument } from '../hooks/useCollection'
import { adminNavGroups } from '../navigation'
import * as S from './styles/content.styled'

const FOOTER_TAB = 'footer'

// Collections with their own managers, linked from here instead of duplicated.
const managers = adminNavGroups
  .flatMap((group) => group.items)
  .filter((item) =>
    ['projects', 'testimonials', 'services', 'pricing', 'faqs', 'gallery', 'team'].includes(
      item.id,
    ),
  )

const pageIcons: Record<string, LucideIcon> = {
  home: Home,
  about: Info,
  projects: FolderKanban,
  testimonials: MessageSquareQuote,
  faqs: CircleHelp,
  team: Users,
  pricing: Wallet,
  contact: Mail,
  'not-found': FileQuestion,
}

const sectionIcons: Record<string, LucideIcon> = {
  hero: Home,
  work: FolderKanban,
  process: Workflow,
  pricing: Wallet,
  plans: Wallet,
  testimonials: MessageSquareQuote,
  feedback: MessageSquareQuote,
  faqs: CircleHelp,
  questions: CircleHelp,
  'final-cta': Megaphone,
  cta: Megaphone,
  start: Megaphone,
  'work-with-us': Megaphone,
  'what-we-do': Compass,
  services: Layers,
  offerings: Layers,
  approach: ListChecks,
  'how-we-work': Workflow,
  'how-pricing-works': Info,
  'who-we-help': Users,
  expectations: ClipboardCheck,
  empty: Inbox,
  principles: ListChecks,
  journey: Route,
  profile: UserRound,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  credentials: Award,
  contact: Mail,
  'next-steps': ListChecks,
  assurances: ShieldCheck,
  callout: Phone,
  form: FileText,
  compare: ListChecks,
}

const iconFor = (map: Record<string, LucideIcon>, id: string) =>
  map[id] ?? FileText

/** "Title | text" per line. */
const parseItems = (value: string): ContentItem[] =>
  lines(value).map((line) => {
    const [title = '', ...rest] = line.split('|')
    return { title: title.trim(), text: rest.join('|').trim() }
  })

export function ContentAdminPage() {
  const { items: pages, status, refresh, mutate } = useCollection(pagesService)
  const siteDoc = useDocument(siteService)
  const [active, setActive] = useState('home')

  const page = pages.find((entry) => entry.id === active)
  const tabs = [
    ...pages.map((entry) => ({
      id: entry.id,
      label: entry.label,
      icon: iconFor(pageIcons, entry.id),
    })),
    { id: FOOTER_TAB, label: 'Footer and contact', icon: PanelBottom },
  ]

  const savePage = (next: PageRecord, message: string) =>
    mutate(() => pagesService.update(next.id, next), message)

  return (
    <AdminPage navId="content" icon={FileText}>
      <S.Managed aria-labelledby="content-managers">
        <S.ManagedHead>
          <Info size={20} strokeWidth={2} aria-hidden="true" />
          <S.ManagedText>
            <S.ManagedTitle id="content-managers">
              Managed separately
            </S.ManagedTitle>
            <S.ManagedNote>
              Edit headings below. Record lists have their own screens.
            </S.ManagedNote>
          </S.ManagedText>
        </S.ManagedHead>
        <S.Chips>
          {managers.map(({ id, label, path, Icon }) => (
            <S.Chip key={id} to={path}>
              <Icon size={16} strokeWidth={2} aria-hidden="true" />
              {label}
            </S.Chip>
          ))}
        </S.Chips>
        <S.ManagedWave aria-hidden="true">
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
        </S.ManagedWave>
      </S.Managed>

      {status === 'loading' && <LoadingState label="Loading page content…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}
      {status === 'ready' && (
        <S.Split>
          <S.Pages>
            <S.PagesLabel>Pages</S.PagesLabel>
            <S.PageNav aria-label="Public pages">
              {tabs.map(({ id, label, icon: Icon }) => (
                <S.PageNavButton
                  key={id}
                  type="button"
                  $active={id === active}
                  aria-current={id === active ? 'page' : undefined}
                  onClick={() => setActive(id)}
                >
                  <Icon size={16} strokeWidth={2} aria-hidden="true" />
                  {label}
                </S.PageNavButton>
              ))}
            </S.PageNav>
          </S.Pages>

          <S.Editor>
            {page && (
              <>
                <S.PublicBar>
                  <S.PublicLabel>Public page: {page.path}</S.PublicLabel>
                  {/* Full page load so the public page shows the latest edits. */}
                  <S.ViewPage
                    href={page.path === '/404' ? '/page-not-found' : page.path}
                  >
                    <ExternalLink size={16} strokeWidth={2} aria-hidden="true" />
                    View page
                  </S.ViewPage>
                </S.PublicBar>
                <PageEditor key={page.id} page={page} onSave={savePage} />
              </>
            )}
            {active === FOOTER_TAB && siteDoc.value && (
              <FooterEditor
                site={siteDoc.value}
                onSave={(next) =>
                  siteDoc.save(next, 'Footer and contact saved.')
                }
              />
            )}
          </S.Editor>
        </S.Split>
      )}
    </AdminPage>
  )
}

type PageEditorProps = {
  page: PageRecord
  onSave: (next: PageRecord, message: string) => Promise<boolean>
}

function PageEditor({ page, onSave }: PageEditorProps) {
  return (
    <>
      {page.header && (
        <BlockForm
          id={`${page.id}-header`}
          title="Page header"
          icon={FileText}
          fields={{
            eyebrow: page.header.eyebrow,
            title: page.header.title,
            description: page.header.description,
          }}
          onSave={(values) =>
            onSave(
              {
                ...page,
                header: {
                  eyebrow: values.eyebrow ?? '',
                  title: values.title ?? '',
                  description: values.description ?? '',
                },
              },
              'Page header saved.',
            )
          }
        />
      )}

      {page.sections.map((section) => (
        <BlockForm
          key={section.id}
          id={`${page.id}-${section.id}`}
          title={section.label}
          icon={iconFor(sectionIcons, section.id)}
          fields={{
            eyebrow: section.eyebrow,
            title: section.title,
            description: section.description,
          }}
          items={section.items}
          actions={section.actions}
          onSave={(values, items, nextActions) => {
            const next: PageSectionRecord = {
              ...section,
              eyebrow:
                section.eyebrow === null ? null : (values.eyebrow ?? ''),
              title: values.title ?? section.title,
              description:
                section.description === null
                  ? null
                  : (values.description ?? ''),
              items: section.items === null ? null : items,
              actions: section.actions == null ? section.actions : nextActions,
            }
            return onSave(
              {
                ...page,
                sections: page.sections.map((s) =>
                  s.id === section.id ? next : s,
                ),
              },
              `${section.label} saved.`,
            )
          }}
        />
      ))}
    </>
  )
}

type BlockFields = {
  eyebrow: string | null
  title: string
  description: string | null
}

type BlockFormProps = {
  id: string
  title: string
  icon: LucideIcon
  fields: BlockFields
  items?: readonly ContentItem[] | null
  actions?: readonly PageCtaAction[] | null
  onSave: (
    values: Partial<Record<keyof BlockFields, string>>,
    items: ContentItem[],
    actions?: PageCtaAction[],
  ) => Promise<boolean>
}

/** One heading block (eyebrow, title, description, optional list and CTA). */
function BlockForm({
  id,
  title,
  icon: Icon,
  fields,
  items,
  actions,
  onSave,
}: BlockFormProps) {
  const [error, setError] = useState<string | undefined>()
  const [ctaError, setCtaError] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [formKey, setFormKey] = useState(0)

  // Remounting the form restores every default, including the icon pickers.
  const reset = () => {
    setFormKey((key) => key + 1)
    setDirty(false)
    setError(undefined)
    setCtaError(undefined)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (!text(data, 'title')) {
      setError('Enter a heading.')
      return
    }
    const nextActions = actions
      ? [1, 2].map((index) => ({
          label: text(data, `action${index}Label`),
          to: text(data, `action${index}To`),
          icon: text(data, `action${index}Icon`),
        }))
      : undefined
    for (const action of nextActions ?? []) {
      if (!action.label || !action.to || !action.icon) {
        setCtaError('Complete both CTA buttons: label, link, and icon.')
        return
      }
      if (!action.to.startsWith('/') && !action.to.startsWith('#')) {
        setCtaError('CTA links must start with "/" or "#".')
        return
      }
      if (!(iconNames as readonly string[]).includes(action.icon)) {
        setCtaError('Use a valid Lucide icon name for each CTA button.')
        return
      }
    }
    setError(undefined)
    setCtaError(undefined)
    setBusy(true)
    const saved = await onSave(
      {
        eyebrow: text(data, 'eyebrow'),
        title: text(data, 'title'),
        description: text(data, 'description'),
      },
      parseItems(text(data, 'items')),
      nextActions,
    )
    setBusy(false)
    if (saved) setDirty(false)
  }

  return (
    <S.SectionCard aria-labelledby={`${id}-heading`}>
      <S.CardHead>
        <S.CardIcon aria-hidden="true">
          <Icon size={16} strokeWidth={2} />
        </S.CardIcon>
        <S.CardTitle id={`${id}-heading`}>{title}</S.CardTitle>
      </S.CardHead>
      <F.Form
        key={formKey}
        onSubmit={submit}
        noValidate
        onInput={() => setDirty(true)}
      >
        <F.Grid>
          {fields.eyebrow !== null && (
            <TextField
              idPrefix={id}
              name="eyebrow"
              label="Eyebrow"
              defaultValue={fields.eyebrow}
            />
          )}
          <TextField
            idPrefix={id}
            name="title"
            label="Heading"
            defaultValue={fields.title}
            error={error}
            wide={fields.eyebrow === null}
          />
          {fields.description !== null && (
            <TextField
              idPrefix={id}
              name="description"
              label="Description"
              multiline
              rows={2}
              defaultValue={fields.description}
              wide
            />
          )}
          {items && (
            <TextField
              idPrefix={id}
              name="items"
              label="List items"
              multiline
              hint="One per line: Title | Text"
              defaultValue={items
                .map((item) => `${item.title} | ${item.text}`)
                .join('\n')}
              wide
            />
          )}
        </F.Grid>
        {actions && (
          <F.Fieldset>
            <legend>CTA buttons</legend>
            <F.Grid>
              <TextField
                idPrefix={`${id}-action1`}
                name="action1Label"
                label="Primary label"
                defaultValue={actions[0]?.label}
                error={ctaError}
              />
              <TextField
                idPrefix={`${id}-action1`}
                name="action1To"
                label="Primary link"
                hint="/path or #anchor"
                defaultValue={actions[0]?.to}
              />
              <F.Field>
                <F.Label htmlFor={`${id}-action1Icon`}>Primary icon</F.Label>
                <IconSelect
                  id={`${id}-action1Icon`}
                  name="action1Icon"
                  defaultValue={actions[0]?.icon ?? 'ArrowRight'}
                  onChange={() => setDirty(true)}
                />
              </F.Field>
              <TextField
                idPrefix={`${id}-action2`}
                name="action2Label"
                label="Secondary label"
                defaultValue={actions[1]?.label}
              />
              <TextField
                idPrefix={`${id}-action2`}
                name="action2To"
                label="Secondary link"
                hint="/path or #anchor"
                defaultValue={actions[1]?.to}
              />
              <F.Field>
                <F.Label htmlFor={`${id}-action2Icon`}>Secondary icon</F.Label>
                <IconSelect
                  id={`${id}-action2Icon`}
                  name="action2Icon"
                  defaultValue={actions[1]?.icon ?? 'ArrowRight'}
                  onChange={() => setDirty(true)}
                />
              </F.Field>
            </F.Grid>
          </F.Fieldset>
        )}
        <S.CardActions>
          <U.SecondaryAction
            type="button"
            disabled={busy || !dirty}
            onClick={reset}
          >
            <RotateCcw size={16} strokeWidth={2} aria-hidden="true" />
            Reset
          </U.SecondaryAction>
          <U.PrimaryAction type="submit" disabled={busy || !dirty}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            {busy ? 'Saving…' : 'Save'}
          </U.PrimaryAction>
        </S.CardActions>
      </F.Form>
    </S.SectionCard>
  )
}

function FooterEditor({
  site,
  onSave,
}: {
  site: SiteRecord
  onSave: (next: SiteRecord) => Promise<boolean>
}) {
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    // Empty values stay pending, so the public site keeps hiding them.
    const contactValue = (key: string) => {
      const value = text(data, key) || null
      return { value, pending: value === null }
    }
    setBusy(true)
    const saved = await onSave({
      ...site,
      footerTagline: text(data, 'footerTagline') || site.footerTagline,
      contact: {
        email: contactValue('email'),
        phone: contactValue('phone'),
        location: contactValue('location'),
        responseTime: contactValue('responseTime'),
      },
    })
    setBusy(false)
    if (saved) setDirty(false)
  }

  const c = site.contact
  return (
    <S.SectionCard aria-labelledby="footer-title">
      <S.CardHead>
        <S.CardIcon aria-hidden="true">
          <PanelBottom size={16} strokeWidth={2} />
        </S.CardIcon>
        <S.CardTitle id="footer-title">
          Footer and contact information
        </S.CardTitle>
      </S.CardHead>
      <U.PanelText>
        Leave a contact field empty until the detail is confirmed. Empty fields
        are never shown on the site.
      </U.PanelText>
      <F.Form onSubmit={submit} noValidate onInput={() => setDirty(true)}>
        <F.Grid>
          <TextField
            idPrefix="footer"
            name="footerTagline"
            label="Footer tagline"
            multiline
            rows={2}
            defaultValue={site.footerTagline}
            wide
          />
          <TextField
            idPrefix="footer"
            name="email"
            label="Public email"
            type="email"
            placeholder="hello@yourdomain.com"
            badge={c.email.value ? undefined : 'Not set'}
            defaultValue={c.email.value}
          />
          <TextField
            idPrefix="footer"
            name="phone"
            label="Public phone"
            placeholder="+63 900 000 0000"
            badge={c.phone.value ? undefined : 'Not set'}
            defaultValue={c.phone.value}
          />
          <TextField
            idPrefix="footer"
            name="location"
            label="Location"
            placeholder="City, Country"
            badge={c.location.value ? undefined : 'Not set'}
            defaultValue={c.location.value}
          />
          <TextField
            idPrefix="footer"
            name="responseTime"
            label="Response time"
            optional
            hint="Only a commitment you can keep."
            defaultValue={c.responseTime.value}
          />
        </F.Grid>
        <S.CardActions>
          <U.PrimaryAction type="submit" disabled={busy || !dirty}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            {busy ? 'Saving…' : 'Save footer and contact'}
          </U.PrimaryAction>
        </S.CardActions>
      </F.Form>
    </S.SectionCard>
  )
}
