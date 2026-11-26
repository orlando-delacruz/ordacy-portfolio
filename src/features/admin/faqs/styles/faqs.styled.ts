import styled, { css } from 'styled-components'
import { Table as BaseTable } from '../../components/styles/admin-ui.styled'

/* ---------- Banner ---------- */

// Reference banner: fixed deep-teal gradient with white text in both themes.
export const Banner = styled.section`
  position: relative;
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  overflow: hidden;
  padding: ${({ theme }) => theme.spacing.lg};
  border: 1px solid color-mix(in srgb, #00dab9 28%, transparent);
  border-radius: ${({ theme }) => theme.radii.lg};
  background: linear-gradient(115deg, #04383a 0%, #064842 55%, #0a5a50 100%);
  color: #ffffff;
`

export const BannerHead = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-start;
  gap: ${({ theme }) => theme.spacing.sm};

  svg {
    flex: none;
    margin-top: 0.125rem;
    color: #7ff0dd;
  }
`

export const BannerText = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
`

export const BannerTitle = styled.h2`
  margin: 0;
  color: #ffffff;
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
`

export const BannerNote = styled.p`
  max-width: 62ch;
  margin: 0;
  color: rgba(226, 255, 249, 0.78);
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.relaxed};
`

export const BannerWave = styled.span`
  position: absolute;
  right: 0;
  bottom: 0;
  width: 60%;
  height: 100%;
  color: #00dab9;
  opacity: 0.35;
  pointer-events: none;
  -webkit-mask-image: linear-gradient(to right, transparent, #000 35%);
  mask-image: linear-gradient(to right, transparent, #000 35%);

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`

/* ---------- Toolbar ---------- */

export const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`

export const ViewToggle = styled.div`
  display: inline-flex;
  gap: 2px;
  margin-left: auto;
  padding: 2px;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surface.default};
`

export const ViewButton = styled.button<{ $active?: boolean }>`
  display: grid;
  place-items: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  cursor: pointer;
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text.accent};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
  }

  ${({ $active, theme }) =>
    $active &&
    css`
      background: ${theme.colors.text.accent};
      color: ${theme.colors.background.default};
    `}
`

/* ---------- Bulk bar ---------- */

export const BulkBar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
`

export const BulkCount = styled.span`
  min-width: 5.5rem;
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`

export const Select = styled.input.attrs({ type: 'checkbox' })`
  width: 1rem;
  height: 1rem;
  margin: 0;
  accent-color: ${({ theme }) => theme.colors.text.accent};
  cursor: pointer;
`

export const BulkButton = styled.button<{ $danger?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  min-height: 2.25rem;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ $danger, theme }) =>
    $danger ? theme.colors.danger.text : theme.colors.text.primary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.text.accent};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
  }
`

/* ---------- Table ---------- */

export const Table = styled(BaseTable)`
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    table-layout: fixed;

    th,
    td {
      padding-inline: 0.75rem;
    }

    th:nth-child(1),
    td:nth-child(1) {
      width: 2.75rem;
    }

    th:nth-child(2) {
      width: 36%;
    }

    th:nth-child(3) {
      width: 21%;
    }

    th:nth-child(4) {
      width: 18%;
    }

    th:nth-child(5) {
      width: 18%;
    }

    /* Drop the text strut so the switch centres on the row. */
    td:nth-child(4) {
      line-height: 0;
    }
  }
`

// Whole-row click opens the FAQ's full view; interactive cells stop propagation.
export const Row = styled.tr`
  cursor: pointer;
`

export const QuestionCell = styled.span`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
`

export const QuestionIcon = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2rem;
  height: 2rem;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.text.accent} 12%,
    transparent
  );
  color: ${({ theme }) => theme.colors.text.accent};
`

export const QuestionText = styled.span`
  overflow: hidden;
  min-width: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const Pills = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing.xs};
`

export const Pill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  max-width: 100%;
  padding: 0.125rem ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.pill};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  white-space: nowrap;

  svg {
    flex: none;
  }
`

export const Toggle = styled.span`
  display: inline-flex;
  align-items: center;
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  white-space: nowrap;
`

/* ---------- Row actions menu ---------- */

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

export const MenuItem = styled.button<{ $danger?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm};
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  color: ${({ $danger, theme }) =>
    $danger ? theme.colors.danger.text : theme.colors.text.primary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  text-align: left;
  cursor: pointer;
  white-space: nowrap;

  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.colors.background.subtle};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: -2px;
  }
`

/* ---------- Grid view ---------- */

export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  gap: ${({ theme }) => theme.spacing.md};
`

export const Card = styled.article`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.lg};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface.default};
`

export const CardHead = styled.div`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`

export const CardActions = styled.span`
  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  margin-left: auto;
`

export const CardQuestion = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
`

