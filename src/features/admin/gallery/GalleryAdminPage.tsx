import {
  Accessibility,
  Eye,
  Image as ImageIcon,
  Images,
  Plus,
  Text,
  Type,
} from 'lucide-react'
import { useState } from 'react'
import type { GalleryImageRecord } from '@/data'
import { createId, galleryService, saveOrder } from '@/services'
import { AdminPage } from '../components/AdminPage'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { DialogPanel, IconField } from '../components/DialogKit'
import { FileField } from '../components/FileField'
import { FormDialog } from '../components/FormDialog'
import type { FieldErrors } from '../components/FormDialog'
import { EditDeleteButtons, OrderButtons } from '../components/RecordControls'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import * as D from '../components/styles/dialog.styled'
import * as F from '../components/styles/form.styled'
import * as U from '../components/styles/admin-ui.styled'
import { TextField } from '../components/TextField'
import { byOrder, formatDate, move, nextOrder, text } from '../format'
import { useCollection } from '../hooks/useCollection'
import * as S from './styles/gallery.styled'

type Dialog =
  | { kind: 'edit'; record: GalleryImageRecord | null; trigger: HTMLButtonElement }
  | { kind: 'delete'; record: GalleryImageRecord; trigger: HTMLButtonElement }
  | null

const validate = (data: FormData): FieldErrors => {
  const errors: FieldErrors = {}
  if (!text(data, 'src')) errors.src = 'Upload an image.'
  if (!text(data, 'title')) errors.title = 'Enter a title.'
  if (text(data, 'alt').length < 5) errors.alt = 'Describe what the image shows.'
  return errors
}

export function GalleryAdminPage() {
  const { items, status, refresh, mutate } = useCollection(galleryService)
  const [dialog, setDialog] = useState<Dialog>(null)
  const images = [...items].sort(byOrder)

  const save = (record: GalleryImageRecord | null, data: FormData) => {
    const fields = {
      src: text(data, 'src'),
      title: text(data, 'title'),
      alt: text(data, 'alt'),
      caption: text(data, 'caption') || null,
      isPublished: data.get('isPublished') === 'on',
    }
    return record
      ? mutate(() => galleryService.update(record.id, fields), 'Image details saved.')
      : mutate(
          () =>
            galleryService.create({
              id: createId('image'),
              ...fields,
              displayOrder: nextOrder(images),
              createdAt: new Date().toISOString(),
            }),
          'Image added.',
        )
  }

  return (
    <AdminPage
      navId="gallery"
      actions={
        <U.PrimaryAction
          type="button"
          aria-haspopup="dialog"
          onClick={(event) => setDialog({ kind: 'edit', record: null, trigger: event.currentTarget })}
        >
          <Plus size={16} strokeWidth={2} aria-hidden="true" />
          Add image
        </U.PrimaryAction>
      }
    >
      {status === 'loading' && <LoadingState label="Loading gallery…" />}
      {status === 'error' && <ErrorState onRetry={refresh} />}
      {status === 'ready' && images.length === 0 && (
        <EmptyState
          icon={Images}
          title="No images yet."
          text="Add an image you own or have permission to use, with alt text describing it."
        />
      )}
      {status === 'ready' && images.length > 0 && (
        <S.Grid>
          {images.map((image, index) => (
            <S.Item key={image.id} $hidden={!image.isPublished}>
              <S.Thumb src={image.src} alt={image.alt} loading="lazy" decoding="async" />
              <S.Meta>
                <p>{image.title}</p>
                {image.caption && <span>{image.caption}</span>}
                <U.Badges>
                  {!image.isPublished && <U.Badge $tone="neutral">Hidden</U.Badge>}
                </U.Badges>
              </S.Meta>
              <U.RowActions>
                <F.Switch>
                  <input
                    type="checkbox"
                    checked={image.isPublished}
                    aria-label={`Show ${image.title}`}
                    onChange={() =>
                      mutate(
                        () => galleryService.update(image.id, { isPublished: !image.isPublished }),
                        image.isPublished ? 'Image hidden.' : 'Image visible.',
                      )
                    }
                  />
                  <span aria-hidden="true">Visible</span>
                </F.Switch>
                <OrderButtons
                  label={image.title}
                  index={index}
                  count={images.length}
                  onMove={(delta) =>
                    mutate(
                      () => saveOrder(galleryService, images, move(images, index, delta)),
                      'Image order updated.',
                    )
                  }
                />
                <EditDeleteButtons
                  label={image.title}
                  onEdit={(event) => setDialog({ kind: 'edit', record: image, trigger: event.currentTarget })}
                  onDelete={(event) => setDialog({ kind: 'delete', record: image, trigger: event.currentTarget })}
                />
              </U.RowActions>
            </S.Item>
          ))}
        </S.Grid>
      )}

      {dialog?.kind === 'edit' && (
        <FormDialog
          title={dialog.record ? 'Edit image details' : 'Add image'}
          submitLabel={dialog.record ? 'Save changes' : 'Add image'}
          icon={<Images size={24} strokeWidth={2} aria-hidden="true" />}
          subtitle={
            dialog.record
              ? `Added ${formatDate(dialog.record.createdAt)}`
              : 'New gallery image'
          }
          validate={validate}
          onSave={(data) => save(dialog.record, data)}
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        >
          {(errors) => (
            <D.Sections>
              <DialogPanel id="image-panel-image" icon={Images} title="Image">
                <IconField icon={ImageIcon}>
                  <FileField
                    name="src"
                    label="Image"
                    folder="gallery"
                    required
                    defaultValue={dialog.record?.src}
                    hint="Upload the image you own or have permission to use."
                    error={errors.src}
                  />
                </IconField>
              </DialogPanel>
              <DialogPanel id="image-panel-details" icon={Text} title="Details">
                <D.Grid>
                  <IconField icon={Type}>
                    <TextField idPrefix="image" name="title" label="Title" required defaultValue={dialog.record?.title} error={errors.title} />
                  </IconField>
                  <IconField icon={Accessibility}>
                    <TextField
                      idPrefix="image"
                      name="alt"
                      label="Alt text"
                      required
                      softLimit={125}
                      hint="What the image shows, for screen reader users."
                      defaultValue={dialog.record?.alt}
                      error={errors.alt}
                    />
                  </IconField>
                  <IconField icon={Text}>
                    <TextField idPrefix="image" name="caption" label="Caption" optional defaultValue={dialog.record?.caption} />
                  </IconField>
                  <IconField icon={Eye}>
                    <F.Field>
                      <F.Label as="span">Visibility</F.Label>
                      <F.Switch>
                        <input
                          type="checkbox"
                          name="isPublished"
                          defaultChecked={dialog.record?.isPublished ?? true}
                        />
                        Visible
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
          title="Delete this image?"
          message={`"${dialog.record.title}" will be permanently removed from the gallery.`}
          onConfirm={() =>
            mutate(
              () => galleryService.remove(dialog.record.id),
              'Image deleted.',
            )
          }
          onClose={() => setDialog(null)}
          returnFocusTo={dialog.trigger}
        />
      )}
    </AdminPage>
  )
}
