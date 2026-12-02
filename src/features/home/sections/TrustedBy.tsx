import { useState } from 'react'
import { Section } from '@/components/ui/Section'
import { sectionCopy } from '@/data'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { useRevealOnce } from '@/hooks/useRevealOnce'
import { trustedBrands } from './trusted-by.data'
import * as S from './styles/trusted-by.styled'

function WordmarkText({ text }: { text: string }) {
  const [before, ...rest] = text.split('&')
  if (rest.length === 0) return <>{text}</>
  return (
    <>
      {before}
      <S.WordmarkAccent>&</S.WordmarkAccent>
      {rest.join('&')}
    </>
  )
}

/** Real client logos, hovered on desktop and tapped on touch screens. */
export function TrustedBy() {
  const [rowRef, revealed] = useRevealOnce<HTMLUListElement>(0.2)
  const [active, setActive] = useState<string | null>(null)
  const isTouch = useMediaQuery('(hover: none), (pointer: coarse)')

  if (trustedBrands.length === 0) return null

  return (
    <Section id="trusted" {...sectionCopy('home', 'trusted')}>
      <S.Row ref={rowRef} data-revealed={revealed || undefined}>
        {trustedBrands.map((brand, index) => (
          <S.Item key={brand.name} $index={index}>
            <S.Tile
              as={isTouch ? 'button' : 'div'}
              type={isTouch ? 'button' : undefined}
              aria-label={isTouch ? `${brand.name} logo` : undefined}
              aria-pressed={isTouch ? active === brand.name : undefined}
              onClick={
                isTouch
                  ? () =>
                      setActive((current) =>
                        current === brand.name ? null : brand.name,
                      )
                  : undefined
              }
              $accent={brand.accent}
              $touch={isTouch}
            >
              {brand.image && (
                <S.Logo
                  src={brand.image.src}
                  alt={brand.image.alt}
                  width={brand.image.width}
                  height={brand.image.height}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {brand.mark && (
                <S.Mark
                  src={brand.mark.src}
                  alt={brand.mark.alt}
                  width={brand.mark.width}
                  height={brand.mark.height}
                  loading="lazy"
                  decoding="async"
                />
              )}
              {brand.wordmark && (
                <S.Wordmark>
                  <WordmarkText text={brand.wordmark} />
                </S.Wordmark>
              )}
            </S.Tile>
          </S.Item>
        ))}
      </S.Row>
    </Section>
  )
}
