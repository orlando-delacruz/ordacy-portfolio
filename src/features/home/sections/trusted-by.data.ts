import amara from '../assets/clients/amara.webp'
import leidiMark from '../assets/clients/leidi-mark.webp'
import melbourne from '../assets/clients/melbourne.webp'
import momentsMark from '../assets/clients/moments-mark.webp'
import sydney from '../assets/clients/sydney.webp'
import zeann from '../assets/clients/zeann.webp'

type BrandImage = {
  src: string
  alt: string
  width: number
  height: number
}

export type TrustedBrand = {
  name: string
  /** Full logo lockup, or the mark that sits beside a wordmark. */
  image?: BrandImage
  mark?: BrandImage
  wordmark?: string
  /** Optional hover accent for the wordmark, e.g. Shot & Prints' ampersand. */
  accent?: string
}

/** Real clients and collaborators. Logos stay code-managed, not CMS records. */
export const trustedBrands: readonly TrustedBrand[] = [
  {
    name: 'Leidi Bud Dentals',
    mark: {
      src: leidiMark,
      alt: '',
      width: 96,
      height: 156,
    },
    wordmark: 'Leidi Bud Dentals',
  },
  {
    name: 'Moments in Blooms',
    mark: {
      src: momentsMark,
      alt: '',
      width: 160,
      height: 154,
    },
    wordmark: 'Moments in Blooms',
  },
  {
    name: 'Melbourne Photobooth Hire',
    image: {
      src: melbourne,
      alt: '',
      width: 320,
      height: 66,
    },
  },
  {
    name: 'Shot and Prints',
    wordmark: 'Shot&Prints',
    accent: '#FF9A6B',
  },
  {
    name: 'Sydney Photobooth Hire',
    image: {
      src: sydney,
      alt: '',
      width: 240,
      height: 135,
    },
  },
  {
    name: 'Amara Feeds',
    image: {
      src: amara,
      alt: '',
      width: 240,
      height: 240,
    },
  },
  {
    name: 'Zeann Feeds',
    image: {
      src: zeann,
      alt: '',
      width: 240,
      height: 240,
    },
  },
]
