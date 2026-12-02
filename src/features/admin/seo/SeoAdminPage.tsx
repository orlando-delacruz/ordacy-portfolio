import {
  Eye,
  Globe,
  Image as ImageIcon,
  Link2,
  Pencil,
  Search,
  Share2,
  Type,
} from 'lucide-react'
import { useState } from 'react'
import { site } from '@/data'
import type { SeoRecord } from '@/data'
import { seoService } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { DialogPanel, IconField } from '../components/DialogKit'
import { FileField } from '../components/FileField'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { isHttpUrl, text } from '../format'
import { useCollection } from '../hooks/useCollection'
import * as S from './styles/seo.styled'

type Editing = { record: SeoRecord; trigger: HTMLButtonElement } | null

const TITLE_LIMIT = 60
const DESCRIPTION_LIMIT = 160

const autoCanonical = (path: string) =>
  path === '*' ? 'None (not indexed)' : new URL(path, site.siteUrl).toString()

const PAGE_TITLES: Record<string, string> = {
  home: 'Home',
  projects: 'Projects',
  testimonials: 'Testimonials',
  pricing: 'Pricing',
  contact: 'Contact',
  about: 'About',
  faqs: 'FAQs',
  privacy: 'Privacy',
  terms: 'Terms',
  notFound: '404',
}

const pageTitle = (id: string) => PAGE_TITLES[id] ?? id

const siteHost = site.siteUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '')

const previewUrl = (path: string) => {
  if (path === '*') return 'Not indexed'
  const segments = path.split('/').filter(Boolean)
  return [siteHost, ...segments].join(' › ')
}

const validate = (data: FormData): FieldErrors => {
  const errors: FieldErrors = {}
  if (!text(data, 'title')) errors.title = 'Enter a page title.'
  if (!text(data, 'description')) errors.description = 'Enter a meta description.'
  for (const key of ['canonical']) {
    const value = text(data, key)
    if (value && !isHttpUrl(value)) errors[key] = 'Enter a full URL (https://…) or leave it empty.'
  }
  return errors
}

const orNull = (data: FormData, key: string) => text(data, key) || null

type MetaRowProps = {
  label: string
  value: string
  hint?: string
  mono?: boolean
}

/** One term and value in a metadata card; the hint stays part of the value. */
function MetaRow({ label, value, hint, mono }: MetaRowProps) {
  return (
    <S.MetaRow>
      <S.MetaLabel>{label}</S.MetaLabel>
      <S.MetaValue $mono={mono}>
        {value}
        {hint && <S.MetaHint>{hint}</S.MetaHint>}
      </S.MetaValue>
    </S.MetaRow>
  )
}

type MeterProps = {
  label: string
  value: number
  limit: number
}

/** Live length against a soft limit; the count carries the meaning, the bar is visual. */
function Meter({ label, value, limit }: MeterProps) {
  const over = value > limit
  return (
    <S.Meter>
      <S.MeterLabel>
        <span>{label}</span>
        <S.MeterCount $over={over}>
          {value} / {limit}
        </S.MeterCount>
      </S.MeterLabel>
      <S.MeterTrack aria-hidden="true">
        <S.MeterFill $ratio={value / limit} $over={over} />
      </S.MeterTrack>
    </S.Meter>
  )
}

export function SeoAdminPage() {
  const { items, status, refresh, mutate } = useCollection(seoService)
  const [editing, setEditing] = useState<Editing>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const active = items.find((page) => page.id === selectedId) ?? items[0]

  return (
    <AdminPage navId="seo">
      {status === 'loading' && <LoadingState label="Loading SEO settings…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}
      {status === 'ready' && items.length === 0 && (
        <EmptyState icon={Search} title="No pages." text="Public pages appear here once they exist in the data layer." />
      )}
      {status === 'ready' && active && (
        <>
          <S.Layout>
            <S.IndexColumn>
              <S.IndexHeader>
                <S.IndexTitle>Pages</S.IndexTitle>
              </S.IndexHeader>
              <S.PageIndex aria-label="Public pages">
                {items.map((page) => (
                  <S.PageButton
                    key={page.id}
                    type="button"
                    $active={page.id === active.id}
                    aria-current={page.id === active.id ? 'page' : undefined}
                    onClick={() => setSelectedId(page.id)}
                  >
                    <Globe size={16} strokeWidth={2} aria-hidden="true" />
                    {pageTitle(page.id)}
                  </S.PageButton>
                ))}
              </S.PageIndex>
            </S.IndexColumn>

            <S.Detail>
              <S.DetailHeader>
                <S.DetailIdentity>
                  <S.PageHeading>{active.title}</S.PageHeading>
                  <U.Badge $tone={active.noindex ? 'neutral' : 'success'}>
                    {active.noindex ? 'Noindex' : 'Indexable'}
                  </U.Badge>
                </S.DetailIdentity>
                <U.PrimaryAction
                  type="button"
                  onClick={(event) =>
                    setEditing({ record: active, trigger: event.currentTarget })
                  }
                >
                  <Pencil size={16} strokeWidth={2} aria-hidden="true" />
                  Edit page SEO
                </U.PrimaryAction>
              </S.DetailHeader>

              <U.Panel aria-labelledby="seo-preview-heading">
                <U.PanelHeader>
                  <U.PanelTitle as="h3" id="seo-preview-heading">
                    Search appearance
                  </U.PanelTitle>
                </U.PanelHeader>
                <S.Preview>
                  <S.PreviewUrl>
                    {active.noindex ? 'Not indexed' : previewUrl(active.path)}
                  </S.PreviewUrl>
                  <S.PreviewTitle>{active.title}</S.PreviewTitle>
                  <S.PreviewDescription>{active.description}</S.PreviewDescription>
                </S.Preview>
                <S.Meters>
                  <Meter label="Title" value={active.title.length} limit={TITLE_LIMIT} />
                  <Meter
                    label="Description"
                    value={active.description.length}
                    limit={DESCRIPTION_LIMIT}
                  />
                </S.Meters>
                <U.Caption>
                  {active.noindex
                    ? 'This page is hidden from search engines, so this preview will not appear in results.'
                    : 'Search engines may rewrite titles and descriptions.'}
                </U.Caption>
              </U.Panel>

              <U.Panel aria-labelledby="seo-canonical-heading">
                <U.PanelHeader>
                  <U.PanelTitle as="h3" id="seo-canonical-heading">
                    Canonical URL
                  </U.PanelTitle>
                </U.PanelHeader>
                <S.MetaList>
                  <MetaRow
                    label={
                      active.path === '*'
                        ? 'Status'
                        : active.canonical
                          ? 'Custom canonical'
                          : 'Default canonical'
                    }
                    value={
                      active.path === '*'
                        ? 'Not used'
                        : active.canonical || autoCanonical(active.path)
                    }
                    mono={active.path !== '*'}
                  />
                </S.MetaList>
                <U.Caption>
                  {active.path === '*'
                    ? 'The 404 page is hidden from search engines, so no canonical URL is used.'
                    : active.canonical
                      ? 'This overrides the URL derived from the site address and page path.'
                      : site.siteUrlPending
                        ? 'Derived from the site address plus the page path. The site address is still pending confirmation in Settings.'
                        : 'Derived from the site address plus the page path.'}
                </U.Caption>
              </U.Panel>

              <U.Panel aria-labelledby="seo-social-heading">
                <U.PanelHeader>
                  <U.PanelTitle as="h3" id="seo-social-heading">
                    Social sharing
                  </U.PanelTitle>
                </U.PanelHeader>
                <S.MetaList>
                  <MetaRow
                    label="Open Graph title"
                    value={active.ogTitle ?? active.title}
                    hint={active.ogTitle ? 'Custom title' : 'Using the SEO title'}
                  />
                  <MetaRow
                    label="Open Graph description"
                    value={active.ogDescription ?? active.description}
                    hint={
                      active.ogDescription
                        ? 'Custom description'
                        : 'Using the meta description'
                    }
                  />
                  <MetaRow
                    label="Open Graph image"
                    value={active.ogImage ?? 'No image set'}
                    hint={
                      active.ogImage
                        ? '1200 × 630 recommended.'
                        : 'Upload a 1200 × 630 image when one is available.'
                    }
                    mono={!!active.ogImage}
                  />
                </S.MetaList>
              </U.Panel>
            </S.Detail>
          </S.Layout>
        </>
      )}

      {editing && (
        <FormDialog
          title={`SEO for ${editing.record.path === '*' ? 'the 404 page' : editing.record.path}`}
          icon={<Search size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle="Search and social sharing metadata"
          validate={validate}
          onClose={() => setEditing(null)}
          returnFocusTo={editing.trigger}
          onSave={(data) =>
            mutate(
              () =>
                seoService.update(editing.record.id, {
                  title: text(data, 'title'),
                  description: text(data, 'description'),
                  canonical: orNull(data, 'canonical'),
                  ogTitle: orNull(data, 'ogTitle'),
                  ogDescription: orNull(data, 'ogDescription'),
                  ogImage: orNull(data, 'ogImage'),
                  noindex: data.get('noindex') === 'on',
                }),
              'SEO settings saved.',
            )
          }
        >
          {(errors) => {
            const r = editing.record
            return (
              <D.Sections>
                <DialogPanel id="seo-panel-search" icon={Search} title="Search results">
                  <IconField icon={Type}>
                    <TextField idPrefix="seo" name="title" label="SEO title" required softLimit={60} defaultValue={r.title} error={errors.title} />
                  </IconField>
                  <TextField
                    idPrefix="seo"
                    name="description"
                    label="Meta description"
                    required
                    multiline
                    rows={3}
                    softLimit={160}
                    defaultValue={r.description}
                    error={errors.description}
                  />
                  {r.path !== '*' && (
                    <IconField icon={Link2}>
                      <TextField
                        idPrefix="seo"
                        name="canonical"
                        label="Canonical URL"
                        type="url"
                        optional
                        hint={`Default: ${autoCanonical(r.path)}`}
                        defaultValue={r.canonical}
                        error={errors.canonical}
                      />
                    </IconField>
                  )}
                  <IconField icon={Eye}>
                    <F.Field>
                      <F.Switch>
                        <input type="checkbox" name="noindex" defaultChecked={!!r.noindex} />
                        Hide from search engines (noindex)
                      </F.Switch>
                    </F.Field>
                  </IconField>
                </DialogPanel>
                <DialogPanel id="seo-panel-social" icon={Share2} title="Social sharing">
                  <IconField icon={Type}>
                    <TextField idPrefix="seo" name="ogTitle" label="Open Graph title" optional hint="Defaults to the SEO title." defaultValue={r.ogTitle} />
                  </IconField>
                  <TextField
                    idPrefix="seo"
                    name="ogDescription"
                    label="Open Graph description"
                    optional
                    multiline
                    rows={2}
                    hint="Defaults to the meta description."
                    defaultValue={r.ogDescription}
                  />
                  <IconField icon={ImageIcon}>
                    <FileField
                      name="ogImage"
                      label="Open Graph image"
                      folder="seo"
                      optional
                      removable
                      hint={
                        r.ogImage
                          ? '1200 × 630 px recommended.'
                          : '1200 × 630 px recommended. None is set yet.'
                      }
                      defaultValue={r.ogImage}
                      error={errors.ogImage}
                    />
                  </IconField>
                </DialogPanel>
              </D.Sections>
            )
          }}
        </FormDialog>
      )}
    </AdminPage>
  )
}
