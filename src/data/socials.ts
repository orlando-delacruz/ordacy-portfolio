import type { SocialLinks, SocialPlatform } from './types'

export type SocialPlatformConfig = {
  id: SocialPlatform
  label: string
}

/** Fixed display order for the sidebar row and the Settings fields. */
export const socialPlatforms: readonly SocialPlatformConfig[] = [
  { id: 'facebook', label: 'Facebook' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'github', label: 'GitHub' },
  { id: 'linkedin', label: 'LinkedIn' },
  { id: 'tiktok', label: 'TikTok' },
]

// Platform roots are deliberate placeholders until the owner saves a profile
// URL in Settings. Keep these in step with data/database/site.json.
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
