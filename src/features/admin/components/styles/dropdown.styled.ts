import styled, { css, keyframes } from 'styled-components'

/*
 * A native picker's option list cannot be styled, so the trigger opens a
 * custom listbox: focusable options, a selected check, and a fixed panel that
 * no scroll container can clip.
 */

export const Wrapper = styled.span`
  position: relative;
  display: inline-flex;
  min-width: 0;
`

export const Trigger = styled.button<{
  $compact?: boolean
  $invalid?: boolean
}>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  min-height: 2.75rem;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.md};
  border: 1px solid
    ${({ $invalid, theme }) =>
      $invalid ? theme.colors.danger.text : theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.background.default};
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  text-align: left;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover:not(:disabled) {
    border-color: ${({ theme }) => theme.colors.text.accent};
  }

  &[aria-expanded='true'] {
    border-color: ${({ theme }) => theme.colors.border.focus};
  }

  &:focus-visible {
    border-color: ${({ theme }) => theme.colors.border.focus};
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 1px;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }

  ${({ $compact, theme }) =>
    $compact &&
    css`
      min-height: 2.25rem;
      padding-block: ${theme.spacing.xs};
    `}

  @media (pointer: coarse) {
    min-height: 2.75rem;
  }
`

export const LeadIcon = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  color: ${({ theme }) => theme.colors.text.secondary};
`

export const TriggerLabel = styled.span`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const Chevron = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  color: ${({ theme }) => theme.colors.text.secondary};
  transition: transform ${({ theme }) => theme.transitions.fast};

  ${Trigger}[aria-expanded='true'] & {
    color: ${({ theme }) => theme.colors.text.accent};
    transform: rotate(180deg);
  }
`

const menuIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

export const Menu = styled.span<{
  $top: number
  $left: number
  $width: number
}>`
  position: fixed;
  top: ${({ $top }) => `${$top}px`};
  left: ${({ $left }) => `${$left}px`};
  z-index: 80;
  display: grid;
  gap: 2px;
  /* Grow to the longest label, never narrower than the trigger. */
  width: max-content;
  min-width: ${({ $width }) => `${$width}px`};
  max-width: min(20rem, calc(100vw - 2rem));
  max-height: 16rem;
  padding: ${({ theme }) => theme.spacing.xs};
  overflow-y: auto;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface.default};
  box-shadow: ${({ theme }) => theme.shadows.md};

  @media (prefers-reduced-motion: no-preference) {
    animation: ${menuIn} 150ms ease-out;
  }
`

export const Option = styled.button<{ $selected?: boolean }>`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  min-height: 2.25rem;
  padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
  border: 0;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent;
  color: ${({ $selected, theme }) =>
    $selected ? theme.colors.text.accent : theme.colors.text.primary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ $selected, theme }) =>
    $selected
      ? theme.typography.fontWeights.bold
      : theme.typography.fontWeights.regular};
  text-align: left;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    background: ${({ theme }) => theme.colors.background.subtle};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: -2px;
  }
`

export const OptionLabel = styled.span`
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const OptionCheck = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 1rem;
  height: 1rem;
  color: ${({ theme }) => theme.colors.text.accent};
`
