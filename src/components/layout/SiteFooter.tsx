import { ArrowUp } from 'lucide-react'
import { SocialIcon } from '@/components/navigation/SocialIcon'
import { BrandLogo, Wordmark } from '@/components/navigation/Wordmark'
import { footerGroups } from '@/components/navigation/navigation'
import { useRevealOnce } from '@/hooks/useRevealOnce'
import { activeSocialLinks, site } from '@/data'
import * as S from './styles/site-footer.styled'

function scrollToTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
}

export function SiteFooter() {
  const year = new Date().getFullYear()
  const socialLinks = activeSocialLinks(site.socials)
  // Columns rise in one after another the first time the footer is seen.
  const [footerRef, revealed] = useRevealOnce<HTMLElement>(0.15)

  return (
    <S.Footer ref={footerRef} data-revealed={revealed || undefined} data-print-hide>
      <S.TopLine aria-hidden="true" />

      <S.Grid>
        <S.Brand $index={0}>
          <S.BrandRow>
            <BrandLogo />
            <Wordmark />
          </S.BrandRow>
          <S.Tagline>{site.footerTagline}</S.Tagline>
          {socialLinks.length > 0 && (
            <S.SocialNav aria-label="Ordacy social profiles">
              <S.SocialList>
                {socialLinks.map(({ id, label, href }) => (
                  <li key={id}>
                    <S.SocialLink
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Ordacy on ${label}`}
                      title={`Ordacy on ${label}`}
                    >
                      <SocialIcon platform={id} />
                    </S.SocialLink>
                  </li>
                ))}
              </S.SocialList>
            </S.SocialNav>
          )}
        </S.Brand>
        {footerGroups.map((group, groupIndex) => {
          const GroupIcon = group.icon
          return (
            <S.NavGroup
              key={group.area}
              aria-label={group.title}
              $area={group.area}
              $index={groupIndex + 1}
            >
              <S.GroupTitle>
                <S.GroupIcon aria-hidden="true">
                  <GroupIcon size={14} strokeWidth={2.25} />
                </S.GroupIcon>
                {group.title}
              </S.GroupTitle>
              <S.LinkList>
                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.to}>
                      <S.FooterLink to={item.to}>
                        <S.LinkIcon aria-hidden="true">
                          <Icon size={16} strokeWidth={2} />
                        </S.LinkIcon>
                        <S.LinkLabel>{item.label}</S.LinkLabel>
                      </S.FooterLink>
                    </li>
                  )
                })}
              </S.LinkList>
            </S.NavGroup>
          )
        })}
      </S.Grid>

      <S.Bottom data-reveal="1">
        <S.Copyright>© {year} Ordacy. All rights reserved.</S.Copyright>
        <S.BackToTop type="button" onClick={scrollToTop}>
          Back up
          <S.BackToTopIcon aria-hidden="true">
            <ArrowUp size={16} strokeWidth={2.25} />
          </S.BackToTopIcon>
        </S.BackToTop>
      </S.Bottom>
    </S.Footer>
  )
}
