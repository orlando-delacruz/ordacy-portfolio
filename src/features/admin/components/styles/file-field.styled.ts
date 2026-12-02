import styled from 'styled-components'

// grid-exempt: preview thumbnails follow the image aspect and the 4/8 grid.
export const Thumb = styled.img`
  width: 96px;
  height: 64px;
  object-fit: cover;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.background.default};
`

export const Empty = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 96px;
  height: 64px;
  border: 1px dashed ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
`

export const FileChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-height: 40px;
  max-width: 16rem;
  padding: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.background.default};
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`

export const Row = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
`

export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
`

/* ---------- Upload card ---------- */

// Responsive media picker: full-width preview on phones, side-by-side from
// `sm` up. Preview sizing is fluid (aspect ratio), so no fixed sizes.
export const MediaCard = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.md};
  padding: ${({ theme }) => theme.spacing.md};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.surface.default} 60%,
    ${({ theme }) => theme.colors.background.default}
  );

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
  }
`

export const MediaPreview = styled.div<{ $empty?: boolean }>`
  display: grid;
  place-items: center;
  align-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  border: 1px
    ${({ $empty }) => ($empty ? 'dashed' : 'solid')}
    ${({ $empty, theme }) =>
      $empty
        ? `color-mix(in srgb, ${theme.colors.brand.secondary} 38%, ${theme.colors.border.default})`
        : theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ $empty, theme }) =>
    $empty
      ? `color-mix(in srgb, ${theme.colors.brand.secondary} 7%, ${theme.colors.background.default})`
      : theme.colors.background.default};
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    width: 96px;
    aspect-ratio: 3 / 2;
  }
`

/* Teal tile for the empty-preview icon, matching the dialog field tiles. */
export const EmptyIcon = styled.span`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.brand.secondary} 22%,
      ${({ theme }) => theme.colors.border.default}
    );
  border-radius: ${({ theme }) => theme.radii.sm};
  background: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.brand.secondary} 10%,
    ${({ theme }) => theme.colors.surface.default}
  );
  color: ${({ theme }) => theme.colors.text.accent};
`

export const MediaInfo = styled.div`
  display: grid;
  align-content: center;
  gap: ${({ theme }) => theme.spacing.sm};
  min-width: 0;
`

export const MediaStatus = styled.p`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.xs};
  overflow-wrap: anywhere;
`

export const Shots = styled.ul`
  display: grid;
  gap: ${({ theme }) => theme.spacing.sm};
  margin: 0;
  padding: 0;
  list-style: none;
`

export const Shot = styled.li`
  display: grid;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  grid-template-columns: auto minmax(0, 1fr);

  & > :last-child {
    grid-column: 1 / -1;
  }

  @media (min-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: auto minmax(0, 1fr) auto;

    & > :last-child {
      grid-column: auto;
    }
  }
`

export const ShotActions = styled.span`
  display: inline-flex;
  gap: ${({ theme }) => theme.spacing.xs};
`
