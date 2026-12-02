import styled, { keyframes } from 'styled-components'

const bootPulse = keyframes`
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.45;
    transform: scale(0.65);
  }
`

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
  z-index: 190;
  display: grid;
  place-items: center;
  padding: ${({ theme }) => theme.spacing.lg};
  overflow: hidden;
`

export const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  background-color: ${({ theme }) => theme.colors.background.default};
  background-image: radial-gradient(
    ellipse at 50% 38%,
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.text.accent} 8%,
      transparent
    ),
    transparent 62%
  );
  pointer-events: none;
`

export const Stage = styled.div`
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 56rem;
  text-align: center;
`

export const Lockup = styled.div`
  display: grid;
  justify-items: center;
`

export const Mark = styled.span`
  display: grid;
  place-items: center;
  width: 4rem;
  height: 4rem;
  opacity: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`

export const Eyebrow = styled.p`
  margin: ${({ theme }) => theme.spacing.md} 0 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  letter-spacing: 0.3em;
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  opacity: 0;
  text-transform: uppercase;
`

export const Title = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  column-gap: 0.22em;
  margin-top: ${({ theme }) => theme.spacing.lg};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: clamp(2rem, 7vw, 4rem);
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  letter-spacing: -0.04em;
  line-height: 1.06;
`

export const Word = styled.span`
  display: block;
  padding: 0.08em 0;
  margin: -0.08em 0;
  overflow: hidden;
  white-space: pre;
`

export const WordInner = styled.span`
  display: block;
  transform: translateY(112%);
  will-change: transform;
`

export const Pipeline = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  width: 100%;
  margin-top: 2.5rem;
  align-items: start;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    margin-top: 3rem;
  }
`

export const Track = styled.div`
  position: absolute;
  top: calc(1.125rem - 1px);
  right: 12.5%;
  left: 12.5%;
  height: 2px;
  background: ${({ theme }) => theme.colors.border.default};
  transform: scaleX(0);
  transform-origin: left;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    top: calc(1.25rem - 1px);
  }
`

export const Dot = styled.span`
  position: absolute;
  top: 50%;
  left: 0;
  width: 0.5rem;
  height: 0.5rem;
  margin: -0.25rem 0 0 -0.25rem;
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.text.accent};
  box-shadow: 0 0 0 0.25rem
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.text.accent} 15%,
      transparent
    );
  opacity: 0;
  will-change: transform;
`

export const Node = styled.div`
  position: relative;
  z-index: 1;
  display: grid;
  justify-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  opacity: 0;
  will-change: opacity, transform;

  &.is-done [data-card] {
    border-color: ${({ theme }) => theme.colors.text.accent};
    color: ${({ theme }) => theme.colors.text.accent};
  }

  &.is-done [data-check] {
    opacity: 1;
    transform: scale(1);
  }
`

export const NodeCardWrap = styled.span`
  position: relative;
  display: block;
`

export const NodeCard = styled.span`
  display: grid;
  place-items: center;
  width: 2.25rem;
  height: 2.25rem;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  transition:
    border-color ${({ theme }) => theme.transitions.base},
    color ${({ theme }) => theme.transitions.base};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    width: 2.5rem;
    height: 2.5rem;
  }
`

export const NodeLabel = styled.span`
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  white-space: nowrap;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    font-size: 0.8125rem;
  }
`

export const Check = styled.span`
  position: absolute;
  top: -0.375rem;
  right: -0.375rem;
  display: grid;
  place-items: center;
  width: 1rem;
  height: 1rem;
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.text.accent};
  box-shadow: 0 0 0 2px ${({ theme }) => theme.colors.background.default};
  color: ${({ theme }) => theme.colors.background.default};
  opacity: 0;
  transform: scale(0.3);
  transition:
    opacity ${({ theme }) => theme.transitions.base},
    transform ${({ theme }) => theme.transitions.base};
`

export const Status = styled.p`
  display: flex;
  min-height: 1.5rem;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: ${({ theme }) => theme.spacing.xl} 0 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
`

export const StatusDot = styled.span`
  width: 0.5rem;
  height: 0.5rem;
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.text.accent};
  animation: ${bootPulse} 1.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

export const SkipButton = styled.button`
  position: fixed;
  right: ${({ theme }) => theme.spacing.md};
  bottom: max(
    ${({ theme }) => theme.spacing.md},
    env(safe-area-inset-bottom)
  );
  z-index: 2;
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: 0 ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  cursor: pointer;
  font-family: inherit;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.text.accent};
    color: ${({ theme }) => theme.colors.text.accent};
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    right: ${({ theme }) => theme.spacing.lg};
    bottom: max(
      ${({ theme }) => theme.spacing.lg},
      env(safe-area-inset-bottom)
    );
  }
`

export const FlyMark = styled.span`
  position: fixed;
  z-index: 3;
  display: grid;
  place-items: center;
  opacity: 0;
  pointer-events: none;
  transform-origin: top left;
  will-change: transform, opacity;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`
