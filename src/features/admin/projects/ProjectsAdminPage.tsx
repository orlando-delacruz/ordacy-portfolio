import {
  Accessibility,
  Eye,
  FileText,
  FolderKanban,
  Frame,
  Globe,
  Image as ImageIcon,
  Images,
  Link2,
  Plus,
  Shapes,
  Tag,
  Type,
} from 'lucide-react'
import { useState } from 'react'
import type { ProjectRecord, ProjectShot, ProjectType } from '@/data'
import { projectsService, saveOrder } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DialogPanel, IconField } from '../components/DialogKit'
import { Dropdown } from '../components/Dropdown'
import { FileField } from '../components/FileField'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { EditDeleteButtons, IconSelect, OrderButtons } from '../components/RecordControls'
import { ShotsField } from '../components/ShotsField'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { byOrder, formatDate, formatDateTime, isHttpUrl, lines, move, nextOrder, slugify, text } from '../format'
import { useCollection } from '../hooks/useCollection'

type Dialog =
  | { kind: 'edit'; record: ProjectRecord | null; trigger: HTMLButtonElement }
  | { kind: 'delete'; record: ProjectRecord; trigger: HTMLButtonElement }
  | null

const projectTypeLabels: Record<ProjectType, string> = {
  'client-project': 'Client project',
  'concept-demo': 'Concept demo',
}

const projectTypeOptions = [
  { value: 'client-project', label: 'Client project (shown with permission)' },
  { value: 'concept-demo', label: 'Concept demo (labeled as concept work)' },
]

/** Shots travel through FormData as a JSON array (see ShotsField). */
const parseShots = (value: string): ProjectShot[] => {
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function validate(data: FormData, others: ProjectRecord[]): FieldErrors {
  const errors: FieldErrors = {}
  const title = text(data, 'title')
  if (!title) errors.title = 'Enter a project title.'
  const slug = slugify(text(data, 'slug') || title)
  if (slug && others.some((project) => project.slug === slug)) {
    errors.slug = 'Another project already uses this slug.'
  }
  if (!text(data, 'category')) errors.category = 'Enter a category.'
  if (text(data, 'summary').length < 20) errors.summary = 'Write a summary (at least 20 characters).'
  if (!text(data, 'imageSrc')) errors.imageSrc = 'Upload a thumbnail image.'
  if (!text(data, 'imageAlt')) errors.imageAlt = 'Describe the image for screen reader users.'
  const url = text(data, 'url')
  if (url && !isHttpUrl(url)) errors.url = 'Enter a full URL (https://…) or leave it empty.'
  const shots = parseShots(text(data, 'screenshots'))
  if (shots.some((shot) => !shot.src || !shot.alt)) {
    errors.screenshots = 'Every screenshot needs alt text.'
  }
  return errors
}

export function ProjectsAdminPage() {
  const { items, status, refresh, mutate } = useCollection(projectsService)
  const [dialog, setDialog] = useState<Dialog>(null)
  const projects = [...items].sort(byOrder)

  const save = (record: ProjectRecord | null, data: FormData) => {
    const now = new Date().toISOString()
    const title = text(data, 'title')
    const slug = slugify(text(data, 'slug') || title)
    const fields = {
      title,
      slug,
      type: text(data, 'type') as ProjectType,
      icon: text(data, 'icon'),
      category: text(data, 'category'),
      summary: text(data, 'summary'),
      details: text(data, 'details'),
      challenge: text(data, 'challenge'),
      solution: text(data, 'solution'),
      features: lines(text(data, 'features')),
      image: { src: text(data, 'imageSrc'), alt: text(data, 'imageAlt') },
      screenshots: parseShots(text(data, 'screenshots')),
      url: text(data, 'url') || null,
      isPublished: data.get('isPublished') === 'on',
      updatedAt: now,
    }
    return record
      ? mutate(() => projectsService.update(record.id, fields), 'Project saved.')
      : mutate(
          () =>
            projectsService.create({
              id: slug,
              ...fields,
              displayOrder: nextOrder(projects),
              createdAt: now,
            }),
          'Project added.',
        )
  }

  return (
    <AdminPage
      navId="projects"
      actions={
        <U.PrimaryAction
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => setDialog({ kind: 'edit', record: null, trigger: event.currentTarget })}
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Add project
        </U.PrimaryAction>
      }
    >
      {status === 'loading' && <LoadingState label="Loading projects…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}
      {status === 'ready' && projects.length === 0 && (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet."
          text="Add a client project you have permission to show, or a clearly labeled concept demo."
        />
      )}
      {status === 'ready' && projects.length > 0 && (
        <U.TableWrap>
          <U.Table>
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Type</th>
                <th scope="col">Category</th>
                <th scope="col">Published</th>
                <th scope="col">Updated</th>
                <th scope="col">
                  <span>Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project, index) => (
                <tr key={project.id}>
                  <td>
                    <U.CellStrong>
                      <strong>{project.title}</strong>
                      <span>/{project.slug}</span>
                    </U.CellStrong>
                  </td>
                  <td data-label="Type">
                    <U.Badge $tone={project.type === 'concept-demo' ? 'warning' : 'info'}>
                      {projectTypeLabels[project.type]}
                    </U.Badge>
                  </td>
                  <td data-label="Category">{project.category}</td>
                  <td data-label="Published">
                    <F.Switch>
                      <input
                        type="checkbox"
                        checked={project.isPublished}
                        aria-label={`Publish ${project.title}`}
                        onChange={() =>
                          mutate(
                            () =>
                              projectsService.update(project.id, {
                                isPublished: !project.isPublished,
                                updatedAt: new Date().toISOString(),
                              }),
                            project.isPublished ? `${project.title} unpublished.` : `${project.title} published.`,
                          )
                        }
                      />
                      <span aria-hidden="true">
                        {project.isPublished ? 'Live' : 'Draft'}
                      </span>
                    </F.Switch>
                  </td>
                  <td data-label="Updated">{formatDate(project.updatedAt)}</td>
                  <td>
                    <U.RowActions>
                      <OrderButtons
                        label={project.title}
                        index={index}
                        count={projects.length}
                        onMove={(delta) =>
                          mutate(
                            () => saveOrder(projectsService, projects, move(projects, index, delta)),
                            'Project order updated.',
                          )
                        }
                      />
                      <EditDeleteButtons
                        label={project.title}
                        onEdit={(event) => setDialog({ kind: 'edit', record: project, trigger: event.currentTarget })}
                        onDelete={(event) => setDialog({ kind: 'delete', record: project, trigger: event.currentTarget })}
                      />
                    </U.RowActions>
                  </td>
                </tr>
              ))}
            </tbody>
          </U.Table>
        </U.TableWrap>
      )}

      {dialog?.kind === 'edit' && (
        <FormDialog
          title={dialog.record ? 'Edit project' : 'Add project'}
          submitLabel={dialog.record ? 'Save changes' : 'Add project'}
          icon={<FolderKanban size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle={
            dialog.record
              ? `Last updated ${formatDateTime(dialog.record.updatedAt)}`
              : 'New client project or concept demo'
          }
          validate={(data) =>
            validate(data, projects.filter((project) => project.id !== dialog.record?.id))
          }
          onSave={(data) => save(dialog.record, data)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        >
          {(errors) => (
            <ProjectFields
              record={dialog.record}
              errors={errors}
              categories={[...new Set(projects.map((project) => project.category))]}
            />
          )}
        </FormDialog>
      )}

      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this project?"
          message={`${dialog.record.title} will be permanently removed from the site and the admin.`}
          onConfirm={() =>
            mutate(
              () => projectsService.remove(dialog.record.id),
              'Project deleted.',
            )
          }
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}
    </AdminPage>
  )
}

type ProjectFieldsProps = {
  record: ProjectRecord | null
  errors: FieldErrors
  categories: string[]
}

function ProjectFields({ record, errors, categories }: ProjectFieldsProps) {
  const p = 'project'
  return (
    <D.Sections>
      <DialogPanel id="project-panel-basics" icon={FolderKanban} title="Basics">
        <D.Grid>
          <IconField icon={Type}>
            <TextField idPrefix={p} name="title" label="Title" required defaultValue={record?.title} error={errors.title} />
          </IconField>
          <IconField icon={Link2}>
            <TextField
              idPrefix={p}
              name="slug"
              label="Slug"
              optional
              hint="Generated from the title when empty."
              defaultValue={record?.slug}
              error={errors.slug}
            />
          </IconField>
          <IconField icon={Shapes}>
            <F.Field>
              <F.Label htmlFor="project-type">
                <span>
                  Type
                  <F.Required aria-hidden="true">*</F.Required>
                  <F.SrOnly>required</F.SrOnly>
                </span>
              </F.Label>
              <Dropdown
                id="project-type"
                name="type"
                defaultValue={record?.type ?? 'client-project'}
                options={projectTypeOptions}
              />
            </F.Field>
          </IconField>
          <IconField icon={Tag}>
            <F.Field>
              <TextField
                idPrefix={p}
                name="category"
                label="Category"
                required
                hint="Used for the filter on the Projects page."
                defaultValue={record?.category}
                error={errors.category}
                list="project-categories"
              />
              <datalist id="project-categories">
                {categories.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </F.Field>
          </IconField>
          <IconField icon={Frame}>
            <F.Field>
              <F.Label htmlFor="project-icon">
                <span>
                  Category icon
                  <F.Required aria-hidden="true">*</F.Required>
                  <F.SrOnly>required</F.SrOnly>
                </span>
              </F.Label>
              <IconSelect id="project-icon" name="icon" defaultValue={record?.icon ?? 'FolderKanban'} />
            </F.Field>
          </IconField>
          <IconField icon={Eye}>
            <F.Field>
              <F.Label as="span">Visibility</F.Label>
              <F.Switch>
                <input
                  type="checkbox"
                  name="isPublished"
                  defaultChecked={record?.isPublished ?? false}
                />
                Published on the site
              </F.Switch>
            </F.Field>
          </IconField>
          <IconField icon={Globe} wide>
            <TextField
              idPrefix={p}
              name="url"
              label="Live project URL"
              type="url"
              optional
              hint="Leave empty to hide the Visit button."
              defaultValue={record?.url}
              error={errors.url}
            />
          </IconField>
        </D.Grid>
      </DialogPanel>

      <DialogPanel id="project-panel-description" icon={FileText} title="Description">
        <TextField
          idPrefix={p}
          name="summary"
          label="Summary"
          required
          multiline
          rows={2}
          softLimit={110}
          hint="Shown on the card and in the details dialog."
          defaultValue={record?.summary}
          error={errors.summary}
        />
        <TextField idPrefix={p} name="details" label="Overview" optional multiline defaultValue={record?.details} />
        <TextField
          idPrefix={p}
          name="challenge"
          label="Business challenge"
          optional
          multiline
          rows={3}
          defaultValue={record?.challenge}
        />
        <TextField
          idPrefix={p}
          name="solution"
          label="Proposed solution"
          optional
          multiline
          rows={3}
          defaultValue={record?.solution}
        />
        <TextField
          idPrefix={p}
          name="features"
          label="What it includes"
          optional
          multiline
          hint="One feature per line."
          defaultValue={record?.features.join('\n')}
        />
      </DialogPanel>

      <DialogPanel id="project-panel-media" icon={Images} title="Images">
        <D.Grid>
          <IconField icon={ImageIcon}>
            <FileField
              name="imageSrc"
              label="Thumbnail"
              folder="projects"
              required
              hideHint
              defaultValue={record?.image.src}
              error={errors.imageSrc}
            />
          </IconField>
          <IconField icon={Accessibility}>
            <TextField idPrefix={p} name="imageAlt" label="Thumbnail alt text" required defaultValue={record?.image.alt} error={errors.imageAlt} />
          </IconField>
        </D.Grid>
        <ShotsField
          name="screenshots"
          label="Gallery screenshots"
          defaultValue={record?.screenshots ?? []}
          error={errors.screenshots}
        />
      </DialogPanel>
    </D.Sections>
  )
}
