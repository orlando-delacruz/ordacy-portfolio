import styled from 'styled-components'

// Shared admin modal kit: banner + scrollable body + fixed footer, bordered
// panels with icon headers, icon-led field rows, and read-only data rows.

export const Shell = styled.div`
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-height: 0;
  height: 100%;
`

export const Body = styled.div`
  display: grid;
  align-content: start;
  gap: ${({ theme }) => theme.spacing.lg};
  min-height: 0;
  padding: ${({ theme }) => theme.spacing.lg};
  overflow: auto;

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.lg}
      ${({ theme }) => theme.spacing.xl};
  }
`

export const Footer = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md}
    ${({ theme }) => theme.spacing.lg};
  border-top: 1px solid ${({ theme }) => theme.colors.border.default};
  background: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.background.default} 45%,
    ${({ theme }) => theme.colors.surface.default}
  );

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    padding: ${({ theme }) => theme.spacing.md}
      ${({ theme }) => theme.spacing.xl};
  }
`

export const Sections = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
`

export const Panel = styled.section`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.md};
  background: color-mix(
    in srgb,
    ${({ theme }) => theme.colors.surface.default} 82%,
    ${({ theme }) => theme.colors.background.default}
  );
`

export const PanelHeader = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.sm};
  padding: ${({ theme }) => theme.spacing.md}
    ${({ theme }) => theme.spacing.lg};
  border-bottom: 1px solid ${({ theme }) => theme.colors.border.default};

  svg {
    flex: none;
    color: ${({ theme }) => theme.colors.text.accent};
  }
`

export const PanelTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.lg};
  font-weight: ${({ theme }) => theme.typography.fontWeights.bold};
`

export const PanelBody = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};
  padding: ${({ theme }) => theme.spacing.lg};

  /* Reference hierarchy: quiet labels above primary field content. */
  label[for] {
    color: ${({ theme }) => theme.colors.text.secondary};
    font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
  }
`

export const Grid = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.lg};

  @media (min-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));

    & > [data-wide] {
      grid-column: 1 / -1;
    }
  }
`

export const FieldRow = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
`

export const FieldTile = styled.span`
  display: grid;
  flex: none;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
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

export const FieldBody = styled.div`
  min-width: 0;
`

/* ---------- Read-only rows ---------- */

export const DataRow = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  gap: ${({ theme }) => theme.spacing.md};
  min-width: 0;
  padding-bottom: ${({ theme }) => theme.spacing.md};
  border-bottom: 1px solid
    color-mix(
      in srgb,
      ${({ theme }) => theme.colors.border.default} 70%,
      transparent
    );
`

export const DataBody = styled.div`
  display: grid;
  gap: ${({ theme }) => theme.spacing.xs};
  min-width: 0;
`

export const DataLabel = styled.span`
  display: block;
  margin: 0;
  color: ${({ theme }) => theme.colors.text.secondary};
  font-size: ${({ theme }) => theme.typography.fontSizes.sm};
  font-weight: ${({ theme }) => theme.typography.fontWeights.medium};
`

export const DataValue = styled.span`
  display: block;
  margin: 0;
  color: ${({ theme }) => theme.colors.text.primary};
  font-size: ${({ theme }) => theme.typography.fontSizes.md};
  overflow-wrap: anywhere;
`

export const DataLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: ${({ theme }) => theme.spacing.xs};
  color: ${({ theme }) => theme.colors.text.accent};
  text-decoration: underline;
  text-underline-offset: 2px;

  &:hover {
    color: ${({ theme }) => theme.colors.brand.primary};
  }
`

export const DataText = styled.p`
  margin: 0;
  padding: ${({ theme }) => theme.spacing.md}
    ${({ theme }) => theme.spacing.lg};
  border: 1px solid ${({ theme }) => theme.colors.border.default};
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.background.default};
  color: ${({ theme }) => theme.colors.text.primary};
  line-height: ${({ theme }) => theme.typography.lineHeights.relaxed};
  white-space: pre-wrap;
`
