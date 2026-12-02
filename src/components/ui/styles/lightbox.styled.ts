import styled, { css, keyframes } from 'styled-components'

export const CLOSE_MS = 200

const backdropIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`

const cardIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(0.75rem) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`

const cardOut = keyframes`
  from {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateY(0.5rem) scale(0.98);
  }
`

export const Dialog = styled.dialog<{
  $closing: boolean
  $size: 'md' | 'sm' | 'lg'
  $feature?: boolean
}>`
  width: min(
    92vw,
    ${({ $size }) =>
      $size === 'sm' ? '30rem' : $size === 'lg' ? '60rem' : '56rem'}
  );
  max-height: 90vh;
  max-height: 90dvh;
  margin: auto;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  box-shadow: ${({ theme }) => theme.shadows.lg};
  overflow: auto;
  animation: ${cardIn} 220ms ease-out;

  /* Feature dialogs keep the banner fixed and scroll the body instead. */
  ${({ $feature }) =>
    $feature &&
    css`
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      overflow: hidden;
    `}

  &::backdrop {
    background: rgba(0, 20, 32, 0.72);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
    animation: ${backdropIn} 220ms ease-out;
  }

  /* Feature dialogs sit in a deeper, softer focus field. */
  ${({ $feature }) =>
    $feature &&
    css`
      &::backdrop {
        background: rgba(0, 20, 32, 0.8);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
      }
    `}

  ${({ $closing }) =>
    $closing &&
    css`
      animation: ${cardOut} ${CLOSE_MS}ms ease-in forwards;

      &::backdrop {
        opacity: 0;
        transition: opacity ${CLOSE_MS}ms ease-in;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    &,
    &::backdrop {
      animation: none;
    }
  }
`

const zoomIn = keyframes`
  from {
    opacity: 0;
    transform: scale(0.92);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
`

const zoomOut = keyframes`
  from {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(0.95);
  }
`

// Image-only viewer: a transparent full-screen dialog over a blurred backdrop.
// Slim title bar, centred image, optional caption. Clicking outside the image
// closes it (see Lightbox.tsx).
export const BareDialog = styled.dialog<{ $closing: boolean }>`
  width: 100vw;
  max-width: none;
  height: 100vh;
  height: 100dvh;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  overflow: hidden;

  &[open] {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
  }

  &::backdrop {
    background: rgba(0, 20, 32, 0.6);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    animation: ${backdropIn} 220ms ease-out;
  }

  ${({ $closing }) =>
    $closing &&
    css`
      &::backdrop {
        opacity: 0;
        transition: opacity ${CLOSE_MS}ms ease-in;
      }
    `}

  @media (prefers-reduced-motion: reduce) {
    &::backdrop {
      animation: none;
    }
  }
`

export const BareHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.md} ${({ theme }) => theme.spacing.xl};
  }
`

export const BareTitle = styled.h2`
  min-width: 0;
  margin: 0;
  overflow: hidden;
  color: ${({ theme }) => theme.colors.brand.white};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  letter-spacing: 0.02em;
  text-overflow: ellipsis;
  white-space: nowrap;
`

export const BareCaption = styled.p`
  justify-self: center;
  max-width: min(90vw, 40rem);
  margin: 0 ${({ theme }) => theme.spacing.md}
    ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.lg};
  border: 1px solid rgba(254, 254, 254, 0.16);
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(0, 20, 32, 0.55);
  color: ${({ theme }) => theme.colors.brand.white};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  text-align: center;
  text-wrap: balance;
`

export const BareBody = styled.div`
  display: grid;
  place-items: center;
  min-width: 0;
  min-height: 0;
  padding: ${({ theme }) => theme.spacing.md};
  animation: ${zoomIn} 260ms cubic-bezier(0.2, 0.9, 0.3, 1.1);

  ${BareDialog}[data-closing] & {
    animation: ${zoomOut} ${CLOSE_MS}ms ease-in forwards;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.xl};
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

export const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md}
    ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.default};
`

export const Title = styled.h2`
  margin: 0;
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
`

/* ---------- Feature dialogs (admin) ---------- */

// Deep teal brand banner: readable white type in both themes, with wave
// ribbons on the right like the reference admin dialogs.
export const FeatureHeader = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.lg};
  overflow: hidden;
  background:
    radial-gradient(
      120% 180% at 100% 0%,
      color-mix(
          in srgb,
          ${({ theme }) => theme.colors.brand.secondary} 18%,
          transparent
        )
        0%,
      transparent 60%
    ),
    linear-gradient(
      115deg,
      color-mix(
          in srgb,
          ${({ theme }) => theme.colors.brand.navy} 80%,
          ${({ theme }) => theme.colors.brand.secondary} 20%
        )
        0%,
      color-mix(
          in srgb,
          ${({ theme }) => theme.colors.brand.navy} 92%,
          ${({ theme }) => theme.colors.brand.secondary} 8%
        )
        58%,
      ${({ theme }) => theme.colors.brand.navy} 100%
    );

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.lg}
      ${({ theme }) => theme.spacing.xl};
  }
`

export const FeatureIcon = styled.span`
  position: relative;
  z-index: 1;
  display: grid;
  flex: none;
  place-items: center;
  width: 3rem;
  height: 3rem;
  border: 1px solid
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.brand.primary} 38%,
      transparent
    );
  border-radius: ${({ theme }) => theme.radii.md};
  background: linear-gradient(
    150deg,
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.brand.secondary} 26%,
      ${({ theme }) => theme.colors.brand.navy}
    ),
    ${({ theme }) => theme.colors.brand.navy}
  );
  color: ${({ theme }) => theme.colors.brand.primary};
  box-shadow: inset 0 1px 0
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.brand.white} 14%,
      transparent
    );
`

export const FeatureHeading = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
  margin-right: auto;
`

export const FeatureTitle = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.brand.white};
  font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  line-height: ${({ theme }) => theme.typography.lineHeights.tight};
  overflow-wrap: anywhere;
`

export const FeatureSubtitle = styled.p`
  margin: 0;
  color: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.brand.white} 78%,
    transparent
  );
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
`

export const FeatureWave = styled.span`
  position: absolute;
  inset-block: 0;
  right: 0;
  width: 55%;
  color: ${({ theme }) => theme.colors.brand.primary};
  pointer-events: none;

  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
`

export const CloseButton = styled.button<{ $bare?: boolean; $banner?: boolean }>`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.surface.subtle};
  color: ${({ theme }) => theme.colors.text.primary};
  transition:
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast},
    transform ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: ${({ theme }) => theme.colors.background.subtle};
    color: ${({ theme }) => theme.colors.text.accent};
  }

  &:active {
    transform: scale(0.96);
  }

  /* Feature banner: a quiet dark ring on the teal band. */
  ${({ $banner, theme }) =>
    $banner &&
    css`
      position: relative;
      z-index: 1;
      flex: none;
      border-color: rgba(254, 254, 254, 0.28);
      background: rgba(0, 20, 32, 0.28);
      color: ${theme.colors.brand.white};

      &:hover {
        background: rgba(254, 254, 254, 0.16);
        color: ${theme.colors.brand.white};
      }

      &:focus-visible {
        outline: 2px solid ${theme.colors.brand.white};
        outline-offset: 2px;
      }
    `}

  /* Bare viewer: light-on-dark control in the slim top bar. */
  ${({ $bare, theme }) =>
    $bare &&
    css`
      flex-shrink: 0;
      border-color: rgba(254, 254, 254, 0.3);
      background: rgba(254, 254, 254, 0.14);
      color: ${theme.colors.brand.white};

      &:hover {
        background: rgba(254, 254, 254, 0.26);
        color: ${theme.colors.brand.white};
      }

      &:focus-visible {
        outline: 2px solid ${theme.colors.brand.white};
        outline-offset: 2px;
      }
    `}
`

export const Body = styled.div<{
  $feature?: boolean
  $scrollBody?: boolean
}>`
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.spacing.lg};

  ${({ $feature }) =>
    $feature &&
    css`
      display: grid;
      place-items: stretch;
      min-height: 0;
      padding: 0;
      overflow: hidden;
    `}

  ${({ $scrollBody, theme }) =>
    $scrollBody &&
    css`
      display: block;
      min-height: 0;
      padding: ${theme.spacing.lg};
      overflow: auto;

      @media (min-width: ${theme.breakpoints.md}) {
        padding: ${theme.spacing.lg} ${theme.spacing.xl};
      }
    `}
`
