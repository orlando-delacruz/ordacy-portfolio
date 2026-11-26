import styled, { css } from 'styled-components'
import { Table as BaseTable } from '../../components/styles/admin-ui.styled'

export type Accent = 'teal' | 'blue' | 'amber' | 'green'

/*
 * Reference accents: brand teal, the status amber/green tokens, and one sky
 * blue the token set does not carry, with a readable light-mode variant.
 */
const accentOf = (
  accent: Accent,
  theme: import('styled-components').DefaultTheme,
) => {
  if (accent === 'teal') {
    return theme.mode === 'dark'
      ? theme.colors.brand.primary
      : theme.colors.text.accent
  }
  if (accent === 'blue') {
    return theme.mode === 'dark' ? '#38BDF8' : '#0369A1'
  }
  return accent === 'amber'
    ? theme.colors.status.warning
    : theme.colors.status.success
}

/* Deliberate row-identification gradients from the reference; the white
   initials must stay legible on all four. */
const avatarGradients = [
  'linear-gradient(135deg, #0EA5A4, #0E7490)',
  'linear-gradient(135deg, #8B5CF6, #6D28D9)',
  'linear-gradient(135deg, #10B981, #047857)',
  'linear-gradient(135deg, #6366F1, #4338CA)',
]

/* ---------- Stat cards ---------- */

export const Stats = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing.md};

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.xl}) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`

export const StatCard = styled.section<{ $accent: Accent }>`
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  overflow: hidden;
  padding: ${({ theme }) => theme.spacing.lg};
  border: 1px solid
    ${({ $accent, theme }) =>
      `color-mix(in srgb, ${accentOf($accent, theme)} 26%, ${theme.colors.border.default})`};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ $accent, theme }) =>
    `linear-gradient(135deg, color-mix(in srgb, ${accentOf($accent, theme)} 9%, ${theme.colors.surface.default}), ${theme.colors.surface.default})`};
  box-shadow: ${({ theme }) => theme.shadows.sm};
`

export const StatIcon = styled.span<{ $accent: Accent }>`
  position: relative;
  z-index: 1;
  display: grid;
  flex: none;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $accent, theme }) =>
    `linear-gradient(135deg, color-mix(in srgb, ${accentOf($accent, theme)} 32%, transparent), color-mix(in srgb, ${accentOf($accent, theme)} 14%, transparent))`};
  box-shadow: inset 0 0 0 1px
    ${({ $accent, theme }) =>
      `color-mix(in srgb, ${accentOf($accent, theme)} 30%, transparent)`};
  color: ${({ $accent, theme }) => accentOf($accent, theme)};
`

export const StatBody = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
`

export const StatLabel = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`

export const StatValue = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
  line-height: ${({ theme }) => theme.typography.lineHeights.tight};
`

// Decorative wave along the card's bottom edge; hidden content stays on top.
export const StatWave = styled.span<{ $accent: Accent }>`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 0;
  height: 2.5rem;
  color: ${({ $accent, theme }) => accentOf($accent, theme)};
  pointer-events: none;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`

/* ---------- Table cells ---------- */

// Whole-row click opens the inquiry; row actions stop propagation.
export const Row = styled.tr`
  cursor: pointer;
`

// Fixed column grid keeps every row on one rhythm; long values ellipsize.
export const Table = styled(BaseTable)`
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    table-layout: fixed;

    th:nth-child(1) {
      width: 34%;
    }

    th:nth-child(2) {
      width: 21%;
    }

    th:nth-child(3) {
      width: 15%;
    }

    th:nth-child(4) {
      width: 18%;
    }

    th:nth-child(5) {
      width: 12%;
      text-align: right;
    }
  }
`

export const Person = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
`

export const Avatar = styled.span<{ $index: number }>`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ $index }) =>
    avatarGradients[$index % avatarGradients.length]};
  color: #FFFFFF;
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  letter-spacing: 0.02em;
`

export const PersonName = styled.strong`
  min-width: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const ProjectType = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
  max-width: 100%;
  color: ${({ theme }) => theme.colors.text.primary};

  svg {
    flex: none;
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`

export const TypeText = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const DateCell = styled.span`
  display: grid;
  gap: 0.125rem;
  white-space: nowrap;

  time {
    color: ${({ theme }) => theme.colors.text.primary};
    font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  }
`

export const TimeText = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
`

/* ---------- Status pill ---------- */

export const StatusPill = styled.span<{ $accent: Accent }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  padding: 0.25rem ${({ theme }) => theme.spacing.sm};
  border: 1px solid
    ${({ $accent, theme }) =>
      `color-mix(in srgb, ${accentOf($accent, theme)} 45%, transparent)`};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $accent, theme }) =>
    `color-mix(in srgb, ${accentOf($accent, theme)} 16%, transparent)`};
  color: ${({ $accent, theme }) => accentOf($accent, theme)};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  white-space: nowrap;
`

/* ---------- Row actions ---------- */

export const RowMenu = styled.span`
  position: relative;
  display: inline-flex;
`

// Fixed so the table's scroll box cannot clip it; positioned from the trigger.
export const MenuList = styled.span<{ $top: number; $left: number }>`
  position: fixed;
  top: ${({ $top }) => `${$top}px`};
  left: ${({ $left }) => `${$left}px`};
  z-index: 20;
  display: grid;
  min-width: 11rem;
  padding: ${({ theme }) => theme.spacing.xs};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface.default};
  box-shadow: ${({ theme }) => theme.shadows.md};
`

const menuItemStyles = css`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm};
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  text-align: left;
  cursor: pointer;
  white-space: nowrap;

  &:hover {
    background: ${({ theme }) => theme.colors.background.subtle};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: -2px;
  }
`

export const MenuItem = styled.button<{ $danger?: boolean }>`
  ${menuItemStyles}
  color: ${({ $danger, theme }) =>
    $danger ? theme.colors.danger.text : theme.colors.text.primary};
`

export const MenuLink = styled.a`
  ${menuItemStyles}
  text-decoration: none;
`
