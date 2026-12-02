import styled from 'styled-components'

export const Grid = styled.ol`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
  gap: ${({ theme }) => theme.spacing.md};
  margin: 0;
  padding: 0;
  list-style: none;
`

export const Item = styled.li<{ $hidden: boolean }>`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.sm};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $hidden, theme }) =>
    $hidden ? theme.colors.surface.subtle : theme.colors.surface.default};

  & > :last-child {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
`

export const Thumb = styled.img`
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.background.subtle};
`

export const Meta = styled.div`
  display: grid;
  gap: 0.25rem;
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.text.primary};
    font-weight: ${({ theme }) => theme.typography.fontWeights.semibold};
  }

  span {
    color: ${({ theme }) => theme.colors.text.secondary};
  }
`
