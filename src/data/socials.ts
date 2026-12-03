import type { SocialLinks, SocialPlatform } from './types'

export type SocialPlatformConfig = {
  id: SocialPlatform
  label: string
}

export type ActiveSocialLink = SocialPlatformConfig & { href: string }

/** Fixed display order for the sidebar row and the Settings fields. */
export const socialPlatforms: readonly SocialPlatformConfig[] = [
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'github', label: 'GitHub' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'tiktok', label: 'TikTok' },
]

// Platform roots are fallbacks for a site document that predates social
// links. A saved URL in the site document replaces its fallback.
export const defaultSocialLinks: SocialLinks = {
  facebook: 'https://www.facebook.com/',
  instagram: 'https://www.instagram.com/',
  github: 'https://github.com/',
  linkedin: 'https://www.linkedin.com/',
  tiktok: 'https://www.tiktok.com/',
}

/**
 * Fills the five keys when a site document predates social links. A present
 * object is kept as-is, so an intentionally blank URL still hides its icon.
 */
export function resolveSocialLinks(
  socials?: Partial<SocialLinks> | null,
): SocialLinks {
  return socials ? { ...defaultSocialLinks, ...socials } : defaultSocialLinks
}

/** The platforms with a non-blank saved URL, in display order. */
export function activeSocialLinks(
  socials?: Partial<SocialLinks> | null,
): ActiveSocialLink[] {
  const resolved = resolveSocialLinks(socials)
  return socialPlatforms.flatMap(({ id, label }) => {
    const href = resolved[id].trim()
    return href ? [{ id, label, href }] : []
  })
}
