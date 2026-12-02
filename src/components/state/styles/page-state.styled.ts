import styled from 'styled-components'
import { contentColumn } from '@/components/ui/styles/layout.styled'

// Page-level state panel: public section rhythm with centered content and no
// closing CTA (the page hero sits above it).
export const PanelSection = styled.section`
  ${contentColumn}
  display: grid;
  justify-items: center;
  padding-block: clamp(3.5rem, 8vw, 5.5rem);
  text-align: center;
`
