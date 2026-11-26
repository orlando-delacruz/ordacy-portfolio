import styled from 'styled-components'
import { Table as BaseTable } from '../../components/styles/admin-ui.styled'

// Content-sized columns: every cell stays on one line and the five columns
// fit the panel without squeezing the row actions.
export const Table = styled(BaseTable)`
  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    th,
    td {
      padding-inline: 0.75rem;
      white-space: nowrap;
    }

    /* Drop the text strut so the switch centres on the row, not its descender. */
    td:nth-child(3) {
      line-height: 0;
    }
  }
`

// Whole-row click opens the member's full view; action cells stop propagation.
export const Row = styled.tr`
  cursor: pointer;
`

export const Toggle = styled.span`
  display: inline-flex;
  align-items: center;
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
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

  &:hover {
    background: ${({ theme }) => theme.colors.background.subtle};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: -2px;
  }
`
