import type { TeamMember } from '@/data'

/** Person JSON-LD built only from confirmed member fields. */
export function personJsonLd(member: TeamMember) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: member.name,
    jobTitle: member.role,
    description: member.headline,
    ...(member.id === 'orlando-dela-cruz' ? { worksFor: { '@type': 'Organization', name: 'AFHomes Group of Companies' } } : {}),
    knowsAbout:
      member.skillGroups && member.skillGroups.length > 0
        ? member.skillGroups.flatMap((group) => [...group.items])
        : member.skills.length > 0
          ? [...member.skills]
          : undefined,
    alumniOf: member.education.map((entry) => entry.school),
    ...(member.avatar ? { image: member.avatar.src } : {}),
  }
}
