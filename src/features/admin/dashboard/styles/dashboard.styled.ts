import { Link } from 'react-router-dom'
import styled, { css } from 'styled-components'
import type { Tone } from '../../components/styles/admin-ui.styled'

const toneColor = (tone: Tone) =>
  ({ theme }: { theme: import('styled-components').DefaultTheme }) =>
    tone === 'danger' ? theme.colors.danger.text : theme.colors.status[tone]

/* ---------- Summary cards ---------- */

export const Stats = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.md};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.xl}) {
    grid-template-columns: 1.2fr repeat(4, minmax(0, 1fr));
  }
`

const cardShell = css`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
  padding: ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface.default};
  box-shadow: ${({ theme }) => theme.shadows.sm};
  color: inherit;
  text-decoration: none;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.text.accent};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
  }
`

export const StatCard = styled(Link)`
  ${cardShell}
`

// Reference hero: deep teal gradient fixed in both themes; white text.
export const FeaturedCard = styled(Link)`
  ${cardShell}
  position: relative;
  overflow: hidden;
  border-color: transparent;
  background: linear-gradient(135deg, #0a6e68 0%, #054c49 100%);

  &:hover {
    border-color: transparent;
  }
`

export const HeroWave = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  height: 2.5rem;
  color: #ffffff;
  pointer-events: none;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`

export const StatIcon = styled.span<{ $onHero?: boolean }>`
  position: relative;
  z-index: 1;
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $onHero, theme }) =>
    $onHero
      ? 'rgba(255, 255, 255, 0.14)'
      : `color-mix(in srgb, ${theme.colors.text.accent} 12%, transparent)`};
  box-shadow: ${({ $onHero }) =>
    $onHero ? 'inset 0 0 0 1px rgba(255, 255, 255, 0.22)' : 'none'};
  color: ${({ $onHero, theme }) =>
    $onHero ? '#ffffff' : theme.colors.text.accent};
`

export const StatBody = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.125rem;
  min-width: 0;
`

export const StatLabel = styled.span`
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  text-overflow: ellipsis;
  white-space: nowrap;

  ${FeaturedCard} & {
    color: rgba(255, 255, 255, 0.82);
  }
`

export const StatValue = styled.span`
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  line-height: ${({ theme }) => theme.typography.lineHeights.tight};

  ${FeaturedCard} & {
    color: #ffffff;
  }
`

export const StatStatus = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};

  &::before {
    width: 0.5rem;
    height: 0.5rem;
    border-radius: ${({ theme }) => theme.radii.round};
    background: ${({ theme }) => theme.colors.status.success};
    content: '';
  }
`

export const StatMeta = styled.span`
  color: rgba(255, 255, 255, 0.78);
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
`

/* ---------- Panels ---------- */

export const Columns = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
  align-items: start;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr);
  }
`

export const Stack = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
`

export const PanelGlyph = styled.span`
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.colors.text.accent};
`

export const PanelLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.accent};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  text-decoration: none;
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
    border-radius: ${({ theme }) => theme.radii.sm};
  }
`

/* ---------- Inquiries panel ---------- */

export const InboxHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`

export const InboxTotal = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  line-height: ${({ theme }) => theme.typography.lineHeights.tight};
`

export const InboxLabel = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`

export const Bar = styled.div`
  display: flex;
  gap: 2px;
  height: 0.75rem;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.background.subtle};
`

export const BarSegment = styled.span<{ $tone: Tone; $weight: number }>`
  flex: ${({ $weight }) => $weight} 1 0;
  background: ${({ $tone }) => toneColor($tone)};
`

export const Legend = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};

  li {
    display: flex;
    align-items: center;
    gap: ${({ theme }) => theme.spacing.sm};
    color: ${({ theme }) => theme.colors.text.secondary};
  }

  strong {
    margin-left: auto;
    color: ${({ theme }) => theme.colors.text.primary};
    font-variant-numeric: tabular-nums;
  }
`

export const Swatch = styled.span<{ $tone: Tone }>`
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 3px;
  background: ${({ $tone }) => toneColor($tone)};
`

/* ---------- Empty slots ---------- */

export const EmptySlot = styled.div`
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing['2xl']} ${({ theme }) => theme.spacing.lg};
  border: 1px dashed
    ${({ theme }) =>
      `color-mix(in srgb, ${theme.colors.text.accent} 28%, ${theme.colors.border.default})`};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) =>
    `color-mix(in srgb, ${theme.colors.text.accent} 4%, ${theme.colors.surface.default})`};
  text-align: center;
`

export const EmptyIcon = styled.span`
  color: ${({ theme }) => theme.colors.text.accent};
`

export const EmptyTitle = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
`

export const EmptyText = styled.p`
  max-width: 32rem;
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.relaxed};
`

/* ---------- Recent inquiries ---------- */

export const RecentTableWrap = styled.div`
  overflow-x: auto;
`

export const RecentTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  text-align: left;

  th {
    padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
    background: ${({ theme }) => theme.colors.background.subtle};
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
    white-space: nowrap;
  }

  th:first-child {
    border-radius: ${({ theme }) => theme.radii.sm} 0 0
      ${({ theme }) => theme.radii.sm};
  }

  th:last-child {
    border-radius: 0 ${({ theme }) => theme.radii.sm}
      ${({ theme }) => theme.radii.sm} 0;
  }

  td {
    padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
    border-top: 1px solid ${({ theme }) => theme.colors.border.default};
    color: ${({ theme }) => theme.colors.text.primary};
  }

  td:first-child {
    font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
    white-space: nowrap;
  }

  td:last-child {
    color: ${({ theme }) => theme.colors.text.secondary};
    white-space: nowrap;
  }
`

/* ---------- Website content ---------- */

export const ContentList = styled.ul`
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;

  li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.border.default};
  }
`

export const ContentRow = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  padding-block: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  text-decoration: none;
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text.accent};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: -2px;
    border-radius: ${({ theme }) => theme.radii.sm};
  }
`

export const ContentValue = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  font-variant-numeric: tabular-nums;
`

export const ContentNote = styled.span`
  color: ${({ theme }) => theme.colors.status.warning};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  white-space: nowrap;
`

export const Chevron = styled.span`
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.background.subtle};
  color: ${({ theme }) => theme.colors.text.secondary};
`

/* ---------- Quick actions ---------- */

export const Actions = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  a {
    justify-content: flex-start;
    min-height: 2.75rem;
    font-size: ${({ theme }) => theme.typography.fontSizes.sm};
    white-space: normal;
  }

  a svg {
    flex: none;
  }
`
