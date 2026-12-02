import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import * as S from './styles/dialog.styled'

type DialogPanelProps = {
  /** Unique id for the panel heading. */
  id: string
  icon: LucideIcon
  title: string
  children: ReactNode
}

/** Bordered section with an icon + title header. */
export function DialogPanel({ id, icon: Icon, title, children }: DialogPanelProps) {
  return (
    <S.Panel aria-labelledby={id}>
      <S.PanelHeader>
        <Icon size={24} strokeWidth={2} aria-hidden="true" />
        <S.PanelTitle id={id}>{title}</S.PanelTitle>
      </S.PanelHeader>
      <S.PanelBody>{children}</S.PanelBody>
    </S.Panel>
  )
}

type IconFieldProps = {
  icon: LucideIcon
  wide?: boolean
  children: ReactNode
}

/** Form field with the reference's left icon tile. */
export function IconField({ icon: Icon, wide, children }: IconFieldProps) {
  return (
    <S.FieldRow data-wide={wide || undefined}>
      <S.FieldTile aria-hidden="true">
        <Icon size={18} strokeWidth={2} />
      </S.FieldTile>
      <S.FieldBody>{children}</S.FieldBody>
    </S.FieldRow>
  )
}

type DataRowProps = {
  icon: LucideIcon
  label: string
  wide?: boolean
  children: ReactNode
}

/** Read-only label/value row with an icon tile. */
export function DataRow({ icon: Icon, label, wide, children }: DataRowProps) {
  return (
    <S.DataRow data-wide={wide || undefined}>
      <S.FieldTile aria-hidden="true">
        <Icon size={18} strokeWidth={2} />
      </S.FieldTile>
      <S.DataBody>
        <S.DataLabel>{label}</S.DataLabel>
        <S.DataValue>{children}</S.DataValue>
      </S.DataBody>
    </S.DataRow>
  )
}
