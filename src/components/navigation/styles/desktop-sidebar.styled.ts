import { Link, NavLink } from 'react-router-dom'
import styled, { keyframes } from 'styled-components'
import * as nav from './navigation.styled'
import { sidebarWidths } from '../navigation'

const hintBounce = keyframes`
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(3px);
  }
`

export const Sidebar = styled.aside<{ $collapsed: boolean }>`
  position: fixed;
  inset-block: 0;
  /* Follow the centered application wrapper on ultra-wide screens instead
     of sticking to the viewport edge. */
  left: max(
    0px,
    calc((100vw - ${({ theme }) => theme.layout.appMaxWidth}) / 2)
  );
  z-index: 20;
  display: none;
  flex-direction: column;
  width: ${({ $collapsed }) =>
    $collapsed ? sidebarWidths.collapsed : sidebarWidths.expanded};
  padding: ${({ $collapsed, theme }) =>
    $collapsed
      ? `${theme.spacing.xl} ${theme.spacing.md} ${theme.spacing.lg}`
      : `${theme.spacing.xl} ${theme.spacing.lg} ${theme.spacing.lg}`};
  overflow: hidden;
  border-right: 1px solid ${({ theme }) => theme.colors.border.default};
  background: ${({ theme }) => theme.colors.background.default};
  transition:
    width ${({ theme }) => theme.transitions.slow},
    padding ${({ theme }) => theme.transitions.slow};

  @media (min-width: ${({ theme }) => theme.breakpoints.lg}) {
    display: flex;
  }
`

export const BrandRow = styled.div`
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
`

export const BrandLink = styled(Link)<{ $collapsed: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 2.75rem;
  border-radius: ${({ theme }) => theme.radii.md};
  text-decoration: none;

  &:hover {
    color: inherit;
  }
`

export const BrandMark = styled.span<{ $collapsed: boolean }>`
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  width: ${({ $collapsed }) => ($collapsed ? '2.75rem' : '7rem')};
  height: ${({ $collapsed }) => ($collapsed ? '2.75rem' : '7rem')};
  transition:
    width ${({ theme }) => theme.transitions.slow},
    height ${({ theme }) => theme.transitions.slow};

  &::before {
    position: absolute;
    inset: -18%;
    border-radius: ${({ theme }) => theme.radii.round};
    background: radial-gradient(
      circle,
      color-mix(
        in srgb,
        ${({ theme }) => theme.colors.text.accent} 22%,
        transparent
      ),
      transparent 68%
    );
    content: '';
    opacity: ${({ $collapsed }) => ($collapsed ? 0.7 : 1)};
    pointer-events: none;
  }

  img {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
`

export const BrandWords = styled.span<{ $collapsed: boolean }>`
  display: grid;
  justify-items: center;
  width: 100%;
  max-height: ${({ $collapsed }) => ($collapsed ? '0' : '10rem')};
  margin-top: ${({ $collapsed, theme }) =>
    $collapsed ? '0' : theme.spacing.md};
  overflow: hidden;
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  transition:
    max-height ${({ theme }) => theme.transitions.slow},
    margin-top ${({ theme }) => theme.transitions.slow},
    opacity ${({ theme }) => theme.transitions.fast};
`

export const BrandName = styled.span`
  & > span {
    display: block;
    color: ${({ theme }) => theme.colors.text.primary};
    font-size: ${({ theme }) => theme.typography.fontSizes['2xl']};
    font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
    letter-spacing: -0.04em;
    line-height: 1.2;
  }
`

export const Markets = styled.span`
  margin-top: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  letter-spacing: 0.02em;
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  text-align: center;
`

export const SocialNav = styled.nav<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  flex: none;
  margin-top: ${({ theme }) => theme.spacing.lg};
`

export const SocialList = styled.ul`
  display: flex;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`

export const SocialLink = styled.a`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.primary};
  transition:
    border-color ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast},
    color ${({ theme }) => theme.transitions.fast},
    transform 200ms ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.text.accent};
    background: ${({ theme }) => theme.colors.surface.subtle};
    color: ${({ theme }) => theme.colors.text.accent};
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover,
    &:active {
      transform: none;
    }
  }
`

export const NavScroll = styled.div`
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  overflow-y: auto;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
`

export const HintRow = styled.div`
  display: grid;
  flex: none;
  min-height: 3rem;
  place-items: center;
`

export const ScrollHint = styled.button`
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.surface.default};
  color: ${({ theme }) => theme.colors.text.accent};
  cursor: pointer;
  transition:
    border-color ${({ theme }) => theme.transitions.base},
    background ${({ theme }) => theme.transitions.base},
    color ${({ theme }) => theme.transitions.base};

  &:hover {
    border-color: ${({ theme }) => theme.colors.text.accent};
    background: ${({ theme }) => theme.colors.surface.subtle};
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.border.focus};
    outline-offset: 2px;
  }
`

export const ScrollHintIcon = styled.span`
  display: grid;
  place-items: center;
  animation: ${hintBounce} 1.4s ease-in-out infinite;

  ${ScrollHint}:hover &,
  ${ScrollHint}:focus-visible & {
    animation-play-state: paused;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`

export const SidebarFooter = styled.footer<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  flex: none;
  margin-top: ${({ theme }) => theme.spacing.xs};
  padding-top: ${({ theme }) => theme.spacing.md};
  border-top: 1px solid ${({ theme }) => theme.colors.border.default};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  line-height: ${({ theme }) => theme.typography.lineHeights.normal};
  text-align: center;
`

export const Nav = styled.nav`
  display: flex;
  flex-direction: column;
  gap: ${({ theme }) => theme.spacing.xs};
`

export const NavDivider = styled.hr<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  margin: ${({ theme }) => `${theme.spacing.md} 0`};
  border: 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border.default};
`

export const NavItem = styled(NavLink)<{ $collapsed: boolean }>`
  ${nav.desktopItemStyles}

  &[aria-current='page'] {
    ${nav.desktopItemActiveStyles}
  }
`

export const ItemIcon = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 1.25rem;
  height: 1.25rem;
  color: inherit;
  transition:
    color ${({ theme }) => theme.transitions.base},
    transform ${({ theme }) => theme.transitions.base};

  ${NavItem}:hover &,
  ${NavItem}:focus-visible & {
    color: ${({ theme }) => theme.colors.text.accent};
    transform: translateY(-1px) scale(1.08);
  }

  @media (prefers-reduced-motion: reduce) {
    ${NavItem}:hover &,
    ${NavItem}:focus-visible & {
      transform: none;
    }
  }
`

export const Label = styled.span<{ $collapsed: boolean }>`
  max-width: ${({ $collapsed }) => ($collapsed ? '0' : '10rem')};
  overflow: hidden;
  opacity: ${({ $collapsed }) => ($collapsed ? 0 : 1)};
  transition:
    max-width ${({ theme }) => theme.transitions.slow},
    opacity ${({ theme }) => theme.transitions.fast};
  white-space: nowrap;
`

export const Beacon = styled.span<{ $collapsed: boolean }>`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'block')};
  position: absolute;
  right: 0.75rem;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: ${({ theme }) => theme.radii.round};
  background: ${({ theme }) => theme.colors.text.accent};
  box-shadow: 0 0 0 0.25rem
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.text.accent} 12%,
      transparent
    );
  opacity: 0;

  a[aria-current='page'] & {
    opacity: 1;
  }
`
