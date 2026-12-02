import styled from 'styled-components'
import { contentColumn } from './layout.styled'

export const Wrapper = styled.section`
  ${contentColumn}
  /* Site-wide section rhythm: 40px top and bottom at every breakpoint.
     2.5rem has no spacing token, so it stays a literal like other one-offs. */
  padding-block: 2.5rem;
`
