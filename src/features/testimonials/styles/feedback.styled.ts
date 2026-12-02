import styled, { css } from 'styled-components'
import { PrimaryAction } from '@/components/ui/styles/buttons.styled'
import type { AppTheme } from '@/styles/theme'

export const FeedbackCta = styled.div`
  display: flex;
  justify-content: center;
  padding-block: ${({ theme }) => theme.spacing['2xl']};
`

export const Trigger = styled(PrimaryAction)`
  width: auto;
  min-height: 2.75rem;
`

export const DialogContent = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  width: 100%;
  min-width: 0;
`

export const DialogLead = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
`

export const Form = styled.form`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
`

export const Row = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: 1fr 1fr;
  }
`

export const Field = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  align-content: start;
`

export const Label = styled.label`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  line-height: 1.35;
`

export const Required = styled.span`
  color: ${({ theme }) => theme.colors.danger.text};
`

export const Optional = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-weight: ${({ theme }) => theme.typography.fontWeights.regular};
`

export const Control = styled.div<{ $alignTop?: boolean }>`
  position: relative;
  display: flex;
  align-items: center;

  & > svg {
    position: absolute;
    left: 0.75rem;
    z-index: 1;
    color: ${({ theme }) => theme.colors.text.secondary};
    pointer-events: none;
    transition: color ${({ theme }) => theme.transitions.base};
  }

  &:focus-within > svg {
    color: ${({ theme }) => theme.colors.text.accent};
  }

  ${({ $alignTop }) =>
    $alignTop
      ? css`
          & > svg {
            top: 1rem;
          }
        `
      : css`
          & > svg {
            top: 50%;
            transform: translateY(-50%);
          }
        `}
`

const controlBorder = (theme: AppTheme) =>
  theme.mode === 'dark'
    ? `color-mix(in srgb, ${theme.colors.text.secondary} 55%, ${theme.colors.surface.default})`
    : `color-mix(in srgb, ${theme.colors.text.secondary} 75%, ${theme.colors.surface.default})`

const controlStyles = css`
  width: 100%;
  min-height: 2.75rem;
  padding: 0 ${({ theme }) => theme.spacing.md} 0 2.25rem;
  border: 1px solid ${({ theme }) => controlBorder(theme)};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  font: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  transition:
    border-color ${({ theme }) => theme.transitions.base},
    background-color ${({ theme }) => theme.transitions.base};

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.secondary};
    opacity: 0.55;
  }

  &:hover:not(:focus-visible) {
    border-color: ${({ theme }) => theme.colors.text.accent};
  }

  &:focus-visible {
    border-color: ${({ theme }) => theme.colors.border.focus};
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 1px;
  }
`

export const Input = styled.input<{ $invalid?: boolean }>`
  ${controlStyles}
  border-color: ${({ $invalid, theme }) =>
    $invalid ? theme.colors.danger.text : controlBorder(theme)};

  ${({ $invalid, theme }) =>
    $invalid &&
    css`
      &:hover:not(:focus-visible),
      &:focus-visible {
        border-color: ${theme.colors.danger.text};
      }
    `}
`

export const Textarea = styled(Input).attrs({ as: 'textarea' })`
  min-height: 8rem;
  padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.md}
    ${({ theme }) => theme.spacing.md} 2.25rem;
  resize: vertical;
`

export const Hint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
`

export const ErrorText = styled.p`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.danger.text};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`

export const Consent = styled.label`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: flex-start;
  min-height: 2.75rem;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  cursor: pointer;
`

export const ConsentBox = styled.input`
  flex: none;
  width: 1.25rem;
  height: 1.25rem;
  margin: 0.1rem 0 0;
  accent-color: ${({ theme }) => theme.colors.brand.primary};
`

export const ConsentText = styled.span`
  min-width: 0;
`

// Honeypot: off-screen, not focusable, ignored by assistive tech.
export const Trap = styled.div`
  position: absolute;
  left: -10000px;
  width: 1px;
  height: 1px;
  overflow: hidden;
`

export const PanelFocus = styled.div`
  border-radius: ${({ theme }) => theme.radii.lg};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: ${({ theme }) => theme.spacing.xs};
  }
`

export const Submit = styled(PrimaryAction)`
  width: 100%;
  border-radius: ${({ theme }) => theme.radii.sm};
`

export const FinePrint = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};

  a {
    color: ${({ theme }) => theme.colors.text.accent};
  }
`
