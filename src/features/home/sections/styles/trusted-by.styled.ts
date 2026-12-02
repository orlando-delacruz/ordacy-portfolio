import styled, { css } from 'styled-components'

const hoverCapable = '@media (hover: hover)'

const selectedTile = css`
  background: ${({ theme }) => theme.colors.brand.white};
  color: ${({ theme }) => theme.colors.brand.navy};
  transform: translateY(-2px);
`

export const Row = styled.ul`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 24px 32px;
  max-width: 68rem;
  margin: 32px auto 0;
  padding: 0;
  list-style: none;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    gap: 40px 48px;
    margin-top: 40px;
  }
`

export const Item = styled.li<{ $index: number }>`
  max-width: 100%;
  opacity: 0;
  transform: translateY(8px);
  transition:
    opacity ${({ theme }) => theme.motion.duration.slow}
      ${({ theme }) => theme.motion.easing.standard},
    transform ${({ theme }) => theme.motion.duration.slow}
      ${({ theme }) => theme.motion.easing.standard};
  transition-delay: calc(${({ $index }) => $index} * 45ms);

  ${Row}[data-revealed] & {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    opacity: 1;
    transform: none;
    transition: none;
  }
`

export const Tile = styled.button<{ $accent?: string }>`
  --accent: ${({ $accent }) => $accent ?? 'currentColor'};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-height: 88px;
  max-width: 100%;
  min-width: 0;
  padding: 12px 16px;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  color: ${({ theme }) => theme.colors.text.secondary};
  font: inherit;
  text-align: center;
  cursor: pointer;
  appearance: none;
  transition:
    background ${({ theme }) => theme.transitions.base},
    color ${({ theme }) => theme.transitions.base},
    transform ${({ theme }) => theme.transitions.base};

  ${hoverCapable} {
    &:hover {
      ${selectedTile}
    }
  }

  &[aria-pressed='true'] {
    ${selectedTile}
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 4px;
    ${selectedTile}
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover,
    &:focus-visible,
    &[aria-pressed='true'] {
      transform: none;
    }
  }
`

const logoBase = css`
  display: block;
  width: auto;
  height: auto;
  object-fit: contain;
  filter: grayscale(1) contrast(1.05);
  opacity: 0.65;
  transition:
    filter ${({ theme }) => theme.transitions.base},
    opacity ${({ theme }) => theme.transitions.base};

  ${({ theme }) =>
    theme.mode === 'dark' &&
    css`
      filter: grayscale(1) invert(1) contrast(1.05);
      opacity: 0.7;
    `}

  ${hoverCapable} {
    ${Tile}:hover & {
      filter: none;
      opacity: 1;
    }
  }

  ${Tile}[aria-pressed='true'] & {
    filter: none;
    opacity: 1;
  }

  ${Tile}:focus-visible & {
    filter: none;
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`

export const Logo = styled.img`
  ${logoBase}
  flex: 0 1 auto;
  max-width: 100%;
  max-height: 64px;
`

export const Mark = styled.img`
  ${logoBase}
  flex: none;
  max-width: 56px;
  max-height: 56px;
`

export const Wordmark = styled.span`
  font-size: ${({ theme }) => theme.typography.fontSizes.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
  letter-spacing: -0.02em;
  line-height: 1.15;
  white-space: nowrap;
`

export const WordmarkAccent = styled.span`
  color: inherit;
  transition: color ${({ theme }) => theme.transitions.base};

  ${hoverCapable} {
    ${Tile}:hover & {
      color: var(--accent);
    }
  }

  ${Tile}[aria-pressed='true'] & {
    color: var(--accent);
  }

  ${Tile}:focus-visible & {
    color: var(--accent);
  }
`
