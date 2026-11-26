import styled from 'styled-components'

/* ---------- Page index ---------- */

export const Layout = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  min-width: 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: minmax(13rem, 16rem) minmax(0, 1fr);
    align-items: start;
  }
`

export const IndexColumn = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    position: sticky;
    top: 5rem;
    align-self: start;
  }
`

export const IndexHeader = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  padding-inline: ${({ theme }) => theme.spacing.xs};
`

export const IndexTitle = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
`

// A rail on desktop, a swipeable strip on narrow screens.
export const PageIndex = styled.nav`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: max-content;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: ${({ theme }) => theme.spacing.xs};
  overflow-x: auto;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface.default};

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-auto-flow: row;
    grid-auto-columns: auto;
    overflow: visible;
  }
`

export const PageButton = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-height: 2.5rem;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $active, theme }) =>
    $active
      ? `color-mix(in srgb, ${theme.colors.text.accent} 12%, transparent)`
      : 'transparent'};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.text.accent : theme.colors.text.secondary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ $active, theme }) =>
    $active
      ? theme.typography.fontWeights.bold
      : theme.typography.fontWeights.semibold};
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  svg {
    flex: none;
  }

  &:hover {
    background: ${({ $active, theme }) =>
      $active
        ? `color-mix(in srgb, ${theme.colors.text.accent} 16%, transparent)`
        : theme.colors.background.subtle};
    color: ${({ $active, theme }) =>
      $active ? theme.colors.text.accent : theme.colors.text.primary};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: -2px;
  }

  @media (pointer: coarse) {
    min-height: 2.75rem;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    width: 100%;
  }
`

/* ---------- Page detail ---------- */

export const Detail = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  min-width: 0;
`

export const DetailHeader = styled.header`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
`

export const DetailIdentity = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
`

export const PageHeading = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xl};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  overflow-wrap: anywhere;
`

/* ---------- Search preview ---------- */

export const Preview = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.background.subtle};
`

export const PreviewUrl = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  overflow-wrap: anywhere;
`

export const PreviewTitle = styled.p`
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text.accent};
  font-size: ${({ theme }) => theme.typography.fontSizes.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`

export const PreviewDescription = styled.p`
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
`

/* ---------- Character meters ---------- */

export const Meters = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`

export const Meter = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
`

export const MeterLabel = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`

export const MeterCount = styled.span<{ $over: boolean }>`
  color: ${({ $over, theme }) =>
    $over ? theme.colors.status.warning : theme.colors.text.secondary};
  font-variant-numeric: tabular-nums;
`

export const MeterTrack = styled.span`
  display: block;
  height: 0.25rem;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.background.subtle};
`

export const MeterFill = styled.span<{ $ratio: number; $over: boolean }>`
  display: block;
  width: ${({ $ratio }) => `${Math.round(Math.min(1, $ratio) * 100)}%`};
  height: 100%;
  border-radius: inherit;
  background: ${({ $over, theme }) =>
    $over ? theme.colors.status.warning : theme.colors.text.accent};
`

/* ---------- Metadata rows ---------- */

export const MetaList = styled.dl`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
  margin: 0;
`

export const MetaRow = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;

  & + & {
    padding-top: ${({ theme }) => theme.spacing.md};
    border-top: 1px solid ${({ theme }) => theme.colors.border.default};
  }
`

export const MetaLabel = styled.dt`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`

export const MetaValue = styled.dd<{ $mono?: boolean }>`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: ${({ $mono }) =>
    $mono
      ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
      : 'inherit'};
  max-width: ${({ theme }) => theme.layout.readingMaxWidth};
  font-size: ${({ $mono, theme }) =>
    $mono
      ? theme.typography.fontSizes.xs
      : theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  overflow-wrap: anywhere;
`

export const MetaHint = styled.span`
  display: block;
  margin-top: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-family: ${({ theme }) => theme.typography.fontFamily};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
`

