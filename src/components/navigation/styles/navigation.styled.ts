import { css } from 'styled-components'

export const compactTooltipStyles = css`
  &::after {
    position: absolute;
    top: 50%;
    left: calc(100% + ${({ theme }) => theme.spacing.md});
    z-index: 50;
    padding: ${({ theme }) => theme.spacing.xs} ${({ theme }) => theme.spacing.sm};
    border-radius: ${({ theme }) => theme.radii.sm};
    background: ${({ theme }) => theme.colors.text.primary};
    box-shadow: ${({ theme }) => theme.shadows.sm};
    color: ${({ theme }) => theme.colors.background.default};
    content: attr(data-tooltip);
    font-size: ${({ theme }) => theme.typography.fontSizes.xs};
    font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
    line-height: ${({ theme }) => theme.typography.lineHeights.normal};
    opacity: 0;
    pointer-events: none;
    transform: translate(-0.25rem, -50%);
    transition:
      opacity ${({ theme }) => theme.transitions.fast},
      transform ${({ theme }) => theme.transitions.fast},
      visibility ${({ theme }) => theme.transitions.fast};
    visibility: hidden;
    white-space: nowrap;
  }

  &:hover::after,
  &:focus-visible::after {
    opacity: 1;
    transform: translate(0, -50%);
    visibility: visible;
  }
`

export const desktopItemStyles = css<{ $collapsed: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) =>
    $collapsed ? 'center' : 'flex-start'};
  gap: ${({ $collapsed }) =>
    $collapsed ? '0' : '0.75rem'};
  width: 100%;
  min-height: 2.75rem;
  padding: ${({ $collapsed }) =>
    $collapsed ? '0' : '0 0.75rem'};
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  text-align: left;
  text-decoration: none;
  transition:
    background ${({ theme }) => theme.transitions.base},
    border-color ${({ theme }) => theme.transitions.base},
    color ${({ theme }) => theme.transitions.base},
    translate ${({ theme }) => theme.transitions.base};

  /* Hover previews a stronger active surface; bold stays active-only. */
  &:hover {
    border-color: color-mix(
      in srgb,
      ${({ theme }) => theme.colors.text.accent} 16%,
      ${({ theme }) => theme.colors.border.default}
    );
    background: color-mix(
      in srgb,
      ${({ theme }) => theme.colors.text.accent} 8%,
      ${({ theme }) => theme.colors.surface.subtle}
    );
    color: ${({ theme }) => theme.colors.text.accent};
    translate: 2px 0;
  }

  &:active {
    translate: 0 0;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover,
    &:active {
      translate: none;
    }
  }

  ${({ $collapsed }) => $collapsed && compactTooltipStyles}
`

export const desktopItemActiveStyles = css`
  border-color: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.text.accent} 28%,
    ${({ theme }) => theme.colors.border.default}
  );
  background: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.text.accent} 10%,
    ${({ theme }) => theme.colors.surface.default}
  );
  color: ${({ theme }) => theme.colors.text.accent};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
`

export const mobileItemStyles = css`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
  min-height: 3.5rem;
  padding: 0;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: transparent;
  color: ${({ theme }) => (theme.mode === 'dark' ? '#ffffff' : '#000000')};
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  line-height: ${({ theme }) => theme.typography.lineHeights.tight};
  opacity: 0.7;
  text-decoration: none;
  transition:
    color ${({ theme }) => theme.transitions.fast},
    opacity ${({ theme }) => theme.transitions.fast};

  &:hover {
    opacity: 1;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
  }
`

export const mobileItemActiveStyles = css`
  color: ${({ theme }) => theme.colors.text.accent};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  opacity: 1;
`
