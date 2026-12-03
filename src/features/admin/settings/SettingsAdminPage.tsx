import { Database, HardDrive, KeyRound, Mail, Save } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import type { SettingsRecord, SiteRecord, SocialLinks } from '@/data'
import { resolveSocialLinks, socialPlatforms } from '@/data'
import { settingsService, siteService } from '@/services'
import { probeStorage } from '@/services/uploads'
import { AdminPage } from '../components/AdminPage'
import { Dropdown } from '../components/Dropdown'
import type { FieldErrors } from '../components/FormDialog'
import { ErrorState, LoadingState } from '../components/States'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { isHttpsUrl, text } from '../format'
import { useDocument } from '../hooks/useCollection'
import * as S from './styles/settings.styled'

// Status is a read-only fact here. Update a row when its integration lands.
type Integration = {
  icon: LucideIcon
  name: string
  status: string
  connected: boolean
  text: string
}

const baseIntegrations: Integration[] = [
  {
    icon: KeyRound,
    name: 'Authentication',
    status: 'Connected (Supabase Auth with TOTP)',
    connected: true,
    text: 'Password and authenticator-code sign-in protect the admin. Every request verifies the session and requires two-factor authentication.',
  },
  {
    icon: Database,
    name: 'Database',
    status: 'Connected (Supabase)',
    connected: true,
    text: 'Content is stored in Supabase Postgres. Edits save through the authenticated API and appear on the public site after its cache refreshes.',
  },
  {
    icon: Mail,
    name: 'Email notifications',
    status: 'Connected (EmailJS)',
    connected: true,
    text: 'Inquiries are saved to the database first, then emailed through EmailJS. Sends are verified server-side; a failed notification never loses the inquiry.',
  },
]

export function SettingsAdminPage() {
  const siteDoc = useDocument(siteService)
  const settingsDoc = useDocument(settingsService)
  const [storageReady, setStorageReady] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    void probeStorage().then((ready) => {
      if (active) setStorageReady(ready)
    })
    return () => {
      active = false
    }
  }, [])

  const site = siteDoc.value
    ? {
        ...siteDoc.value,
        socials: resolveSocialLinks(siteDoc.value.socials),
      }
    : null

  const storage: Integration = {
    icon: HardDrive,
    name: 'File storage',
    status:
      storageReady === null
        ? 'Checking…'
        : storageReady
          ? 'Connected (Supabase Storage)'
          : 'Not configured',
    connected: storageReady === true,
    text:
      storageReady === null
        ? 'Checking the media bucket…'
        : storageReady
          ? 'Images and the resume PDF upload to Supabase Storage from the admin. Files are limited to 4 MB.'
          : 'The media bucket did not answer, so uploads are unavailable right now.',
  }
  const integrations = [...baseIntegrations, storage]

  return (
    <AdminPage navId="settings">
      {siteDoc.status === 'loading' && <LoadingState />}
      {siteDoc.status === 'error' && <ErrorState onRetry={() => window.location.reload()} />}
      {site && (
        <>
          <SiteForm site={site} onSave={(next) => siteDoc.save(next, 'Site details saved.')} />
          <SocialLinksForm site={site} onSave={(next) => siteDoc.save(next, 'Social links saved.')} />
          <ProfileStatsForm site={site} onSave={(next) => siteDoc.save(next, 'Profile stats saved.')} />
        </>
      )}

      {settingsDoc.value && (
        <PreferencesForm
          settings={settingsDoc.value}
          onSave={(next) => settingsDoc.save(next, 'Preferences saved.')}
        />
      )}

      <U.Panel aria-labelledby="settings-integrations">
        <U.PanelHeader>
          <U.PanelTitle id="settings-integrations">Integrations and security</U.PanelTitle>
        </U.PanelHeader>
        <S.StatusList>
          {integrations.map(({ icon: Icon, name, status, connected, text }) => (
            <li key={name}>
              <Icon size={18} strokeWidth={2} aria-hidden="true" />
              <div>
                <strong>
                  {name}{' '}
                  <U.Badge $tone={connected ? 'success' : 'neutral'}>
                    {status}
                  </U.Badge>
                </strong>
                <p>{text}</p>
              </div>
            </li>
          ))}
        </S.StatusList>
      </U.Panel>
    </AdminPage>
  )
}

function SiteForm({ site, onSave }: { site: SiteRecord; onSave: (next: SiteRecord) => Promise<boolean> }) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [dirty, setDirty] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const found: FieldErrors = {}
    if (!text(data, 'name')) found.name = 'Enter the business name.'
    if (!isHttpsUrl(text(data, 'siteUrl'))) found.siteUrl = 'Enter the full site address (https://…).'
    const customDomain = text(data, 'customDomain').toLowerCase()
    if (customDomain && !/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(customDomain)) {
      found.customDomain = 'Enter a domain such as example.com, without https:// or a path.'
    }
    if (data.get('useCustomDomain') === 'on' && !customDomain) {
      found.customDomain = 'Enter your custom domain before turning it on.'
    }
    if (data.get('useCustomDomain') === 'on' && data.get('customDomainConfirmed') !== 'on') {
      found.customDomainConfirmed = 'Confirm that this domain opens the Ordacy site.'
    }
    setErrors(found)
    if (Object.keys(found).length > 0) return
    const saved = await onSave({
      ...site,
      name: text(data, 'name'),
      tagline: text(data, 'tagline'),
      description: text(data, 'description'),
      siteUrl: text(data, 'siteUrl'),
      siteUrlPending: data.get('siteUrlConfirmed') !== 'on',
      customDomain,
      useCustomDomain: data.get('useCustomDomain') === 'on',
    })
    if (saved) setDirty(false)
  }

  return (
    <U.Panel aria-labelledby="settings-site">
      <U.PanelHeader>
        <U.PanelTitle id="settings-site">Site details</U.PanelTitle>
      </U.PanelHeader>
      <F.Form
        onSubmit={submit}
        noValidate
        onInput={() => setDirty(true)}
        onChange={() => setDirty(true)}
      >
        <F.Grid>
          <TextField idPrefix="site" name="name" label="Business name" required defaultValue={site.name} error={errors.name} />
          <TextField idPrefix="site" name="tagline" label="Tagline" defaultValue={site.tagline} />
          <TextField idPrefix="site" name="description" label="Description" multiline rows={3} defaultValue={site.description} wide />
          <TextField
            idPrefix="site"
            name="siteUrl"
            label="Site URL"
            type="url"
            required
            hint="Used for canonical URLs and the sitemap."
            defaultValue={site.siteUrl}
            error={errors.siteUrl}
          />
          <F.Field>
            <F.Label as="span">Domain status</F.Label>
            <F.Switch>
              <input type="checkbox" name="siteUrlConfirmed" defaultChecked={!site.siteUrlPending} />
              This domain is confirmed
            </F.Switch>
          </F.Field>
          <TextField idPrefix="site" name="customDomain" label="Custom domain" hint="Enter the domain without https:// or a path." defaultValue={site.customDomain} error={errors.customDomain} />
          <F.Field>
            <F.Label as="span">Custom domain search addresses</F.Label>
            <F.Switch>
              <input type="checkbox" name="useCustomDomain" defaultChecked={site.useCustomDomain} />
              Use custom domain
            </F.Switch>
            {errors.customDomainConfirmed && <F.ErrorText>{errors.customDomainConfirmed}</F.ErrorText>}
            <F.Switch>
              <input type="checkbox" name="customDomainConfirmed" defaultChecked={site.useCustomDomain} />
              I connected this domain in Vercel and confirmed it opens this site
            </F.Switch>
          </F.Field>
        </F.Grid>
        <F.Actions>
          <U.PrimaryAction type="submit" disabled={!dirty}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            Save site details
          </U.PrimaryAction>
        </F.Actions>
      </F.Form>
    </U.Panel>
  )
}

function SocialLinksForm({ site, onSave }: { site: SiteRecord; onSave: (next: SiteRecord) => Promise<boolean> }) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)
  const socials = resolveSocialLinks(site.socials)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const found: FieldErrors = {}
    const next = {} as SocialLinks

    for (const platform of socialPlatforms) {
      const value = text(data, platform.id)
      if (value && !isHttpsUrl(value)) {
        found[platform.id] =
          'Enter the full https:// address or leave it blank.'
      }
      next[platform.id] = value
    }

    setErrors(found)
    if (Object.keys(found).length > 0) return

    setBusy(true)
    const saved = await onSave({ ...site, socials: next })
    setBusy(false)
    if (saved) setDirty(false)
  }

  return (
    <U.Panel aria-labelledby="settings-social">
      <U.PanelHeader>
        <U.PanelTitle id="settings-social">Social links</U.PanelTitle>
      </U.PanelHeader>
      <U.PanelText>
        These icons appear under the brand in the desktop sidebar and open in a
        new tab. Replace the placeholders with your profile URLs; leave a field
        blank to hide that icon.
      </U.PanelText>
      <F.Form
        onSubmit={submit}
        noValidate
        onInput={() => setDirty(true)}
        onChange={() => setDirty(true)}
      >
        <F.Grid>
          {socialPlatforms.map((platform) => (
            <TextField
              key={platform.id}
              idPrefix="social"
              name={platform.id}
              label={platform.label}
              type="url"
              defaultValue={socials[platform.id]}
              error={errors[platform.id]}
              placeholder="https://…"
              wide={platform.id === 'tiktok'}
            />
          ))}
        </F.Grid>
        <F.Actions>
          <U.PrimaryAction type="submit" disabled={busy || !dirty}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            {busy ? 'Saving…' : 'Save social links'}
          </U.PrimaryAction>
        </F.Actions>
      </F.Form>
    </U.Panel>
  )
}

function ProfileStatsForm({ site, onSave }: { site: SiteRecord; onSave: (next: SiteRecord) => Promise<boolean> }) {
  const [busy, setBusy] = useState(false)
  const [dirty, setDirty] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setBusy(true)
    const saved = await onSave({
      ...site,
      profileStats: {
        views: text(data, 'profileViews').trim(),
        likes: text(data, 'profileLikes').trim(),
      },
    })
    setBusy(false)
    if (saved) setDirty(false)
  }

  return (
    <U.Panel aria-labelledby="settings-profile-stats">
      <U.PanelHeader>
        <U.PanelTitle id="settings-profile-stats">Profile stats</U.PanelTitle>
      </U.PanelHeader>
      <U.PanelText>
        Views and likes are counted live. The values here are fallbacks used
        when a counter is unavailable; a blank value hides that stat. Projects
        counts published projects automatically.
      </U.PanelText>
      <F.Form
        onSubmit={submit}
        noValidate
        onInput={() => setDirty(true)}
        onChange={() => setDirty(true)}
      >
        <F.Grid>
          <TextField
            idPrefix="sitestats"
            name="profileViews"
            label="Views fallback"
            hint="Used only if the live count is unavailable. Leave blank to hide the Views stat."
            defaultValue={site.profileStats.views}
          />
          <TextField
            idPrefix="sitestats"
            name="profileLikes"
            label="Likes fallback"
            hint="Used only if the live count is unavailable. Leave blank to hide the Likes stat."
            defaultValue={site.profileStats.likes}
          />
        </F.Grid>
        <F.Actions>
          <U.PrimaryAction type="submit" disabled={busy || !dirty}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            {busy ? 'Saving…' : 'Save profile stats'}
          </U.PrimaryAction>
        </F.Actions>
      </F.Form>
    </U.Panel>
  )
}

function PreferencesForm({
  settings,
  onSave,
}: {
  settings: SettingsRecord
  onSave: (next: SettingsRecord) => Promise<boolean>
}) {
  const standardSizes = [10, 15, 20]
  const pageSizes = standardSizes.includes(settings.inquiriesPageSize)
    ? standardSizes
    : [...standardSizes, settings.inquiriesPageSize].sort((a, b) => a - b)

  const [dirty, setDirty] = useState(false)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const saved = await onSave({
      ...settings,
      inquiriesPageSize: Number(text(data, 'inquiriesPageSize')) || 10,
    })
    if (saved) setDirty(false)
  }

  return (
    <U.Panel aria-labelledby="settings-prefs">
      <U.PanelHeader>
        <U.PanelTitle id="settings-prefs">Admin preferences</U.PanelTitle>
      </U.PanelHeader>
      <F.Form onSubmit={submit}>
        <F.Field>
          <F.Label htmlFor="prefs-page-size">Inquiries per page</F.Label>
          <Dropdown
            id="prefs-page-size"
            name="inquiriesPageSize"
            defaultValue={String(settings.inquiriesPageSize)}
            onChange={() => setDirty(true)}
            options={pageSizes.map((size) => ({
              value: String(size),
              label: String(size),
            }))}
          />
        </F.Field>
        <F.Actions>
          <U.PrimaryAction type="submit" disabled={!dirty}>
            <Save size={16} strokeWidth={2} aria-hidden="true" />
            Save preferences
          </U.PrimaryAction>
        </F.Actions>
      </F.Form>
    </U.Panel>
  )
}
