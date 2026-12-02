import { css } from 'styled-components'

// One public content column shared by the page hero copy and every section.
export const contentColumn = css`
  width: 100%;
  max-width: ${({ theme }) => theme.layout.contentColumnMaxWidth};
  margin-inline: auto;
`
