import { useLayoutEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { resolveSocialLinks, site, socialPlatforms } from '@/data'
import type { NavigationItem } from './navigation'
import { primaryNavItems, secondaryNavItems } from './navigation'
import { SocialIcon } from './SocialIcon'
import { BrandLogo, Wordmark } from './Wordmark'
import * as S from './styles/desktop-sidebar.styled'

type DesktopSidebarProps = {
  collapsed: boolean
}

export function DesktopSidebar({ collapsed }: DesktopSidebarProps) {
  const socials = resolveSocialLinks(site.socials)
  const socialLinks = socialPlatforms.flatMap(({ id, label }) => {
    const href = socials[id].trim()
    return href ? [{ id, label, href }] : []
  })
  const navScrollRef = useRef<HTMLDivElement>(null)
  const [hasMoreLinks, setHasMoreLinks] = useState(false)
  const year = new Date().getFullYear()

  useLayoutEffect(() => {
    const scroll = navScrollRef.current
    if (!scroll) return

    let cancelled = false
    const update = () => {
      if (cancelled) return
      setHasMoreLinks(
        scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight > 2,
      )
    }

    update()
    scroll.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(scroll)
    window.addEventListener('resize', update)
    document.fonts?.ready.then(update).catch(() => {})

    return () => {
      cancelled = true
      scroll.removeEventListener('scroll', update)
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  const scrollMore = () => {
    const scroll = navScrollRef.current
    if (!scroll) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    scroll.scrollTo({
      top: scroll.scrollHeight,
      behavior: reduce ? 'auto' : 'smooth',
    })
  }

  const renderItem = (item: NavigationItem) => {
    const Icon = item.icon

    return (
      <S.NavItem
        key={item.to}
        to={item.to}
        end={item.end}
        $collapsed={collapsed}
        data-tooltip={collapsed ? item.label : undefined}
      >
        <S.ItemIcon>
          <Icon size={20} strokeWidth={2} aria-hidden="true" />
        </S.ItemIcon>
        <S.Label $collapsed={collapsed}>{item.label}</S.Label>
        <S.Beacon $collapsed={collapsed} aria-hidden="true" />
      </S.NavItem>
    )
  }

  return (
    <S.Sidebar
      $collapsed={collapsed}
      aria-label="Ordacy sidebar"
      data-print-hide
    >
      <S.BrandRow data-intro-reveal="rail-brand">
        <S.BrandLink
          to="/"
          $collapsed={collapsed}
          aria-label="Ordacy home"
        >
          <S.BrandMark $collapsed={collapsed} data-boot-target>
            <BrandLogo />
          </S.BrandMark>
          <S.BrandWords $collapsed={collapsed}>
            <S.BrandName>
              <Wordmark />
            </S.BrandName>
            {site.markets.length > 0 && (
              <S.Markets>{site.markets.join(' · ')}</S.Markets>
            )}
          </S.BrandWords>
        </S.BrandLink>
      </S.BrandRow>

      {socialLinks.length > 0 && (
        <S.SocialNav
          $collapsed={collapsed}
          aria-label="Social profiles"
          data-intro-reveal="rail-social"
        >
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

      <S.NavScroll ref={navScrollRef} data-intro-reveal="rail-nav">
        <S.NavDivider $collapsed={collapsed} />

        <S.Nav id="desktop-primary-navigation" aria-label="Primary navigation">
          {primaryNavItems.map(renderItem)}
        </S.Nav>

        <S.Nav aria-label="Pages navigation">
          <S.NavDivider $collapsed={collapsed} />
          {secondaryNavItems.map(renderItem)}
        </S.Nav>
      </S.NavScroll>

      <S.HintRow>
        {hasMoreLinks && (
          <S.ScrollHint
            type="button"
            aria-label="Scroll for more navigation links"
            title="More navigation links"
            onClick={scrollMore}
          >
            <S.ScrollHintIcon aria-hidden="true">
              <ChevronDown size={20} strokeWidth={2} />
            </S.ScrollHintIcon>
          </S.ScrollHint>
        )}
      </S.HintRow>

      <S.SidebarFooter $collapsed={collapsed}>
        © {year} Ordacy. All rights reserved.
      </S.SidebarFooter>
    </S.Sidebar>
  )
}
