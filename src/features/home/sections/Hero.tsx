import { useEffect, useRef, useState } from 'react'
import { FolderKanban, Phone, ThumbsUp } from 'lucide-react'
import { useAppTheme } from '@/app/theme-context'
import darkAvatar from '@/assets/images/ordacy-avatar-dark-mode.png'
import lightAvatar from '@/assets/images/ordacy-avatar.png'
import { VisuallyHidden } from '@/components/state/VisuallyHidden'
import { Lightbox } from '@/components/ui/Lightbox'
import { TeamStrip } from '@/features/team/components/TeamStrip'
import { useCountUp } from '@/hooks/useCountUp'
import { getLikes, setLiked as saveLike } from '@/services/likes'
import { recordView } from '@/services/views'
import * as S from './styles/hero.styled'
import { getSection, projects, site } from '@/data'

const LIKED_KEY = 'ordacy-hero-liked'

function readLiked(): boolean {
  try {
    return localStorage.getItem(LIKED_KEY) === '1'
  } catch {
    return false
  }
}

function writeLiked(liked: boolean) {
  try {
    localStorage.setItem(LIKED_KEY, liked ? '1' : '0')
  } catch {
    // Storage unavailable (private mode): keep the state for this visit.
  }
}

/** A whole-number fallback such as "0" or "1,234"; other text stays as-is. */
function parseCount(value: string): number | null {
  const normalized = value.replace(/,/g, '').trim()
  return /^\d+$/.test(normalized) ? Number(normalized) : null
}

function statText(
  live: number | null,
  fallback: string,
  animated: number | null,
): string {
  if (live !== null) return (animated ?? live).toLocaleString()
  return animated === null ? fallback : animated.toLocaleString()
}

type LightboxContent = 'cover' | 'avatar' | null

export function Hero() {
  const { theme } = useAppTheme()
  const [lightbox, setLightbox] = useState<LightboxContent>(null)
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null)
  const [liked, setLiked] = useState(readLiked)
  const [likeCount, setLikeCount] = useState<number | null>(null)
  const [viewCount, setViewCount] = useState<number | null>(null)
  const [likeBusy, setLikeBusy] = useState(false)
  const [likeError, setLikeError] = useState('')
  const interacted = useRef(false)
  // Remounts the icon so the pop animation restarts on every click.
  const [likePulse, setLikePulse] = useState(0)

  const avatar = theme === 'dark' ? darkAvatar : lightAvatar
  const viewFallback = site.profileStats.views.trim()
  const likeFallback = site.profileStats.likes.trim()
  const animatedViews = useCountUp(viewCount ?? parseCount(viewFallback))
  const animatedProjects = useCountUp(projects.length)
  const animatedLikes = useCountUp(likeCount ?? parseCount(likeFallback))

  useEffect(() => {
    let active = true
    getLikes()
      .then((state) => {
        if (!active || interacted.current) return
        setLikeCount(state.count)
        setLiked(state.liked)
        writeLiked(state.liked)
      })
      .catch(() => {
        // Keep the Settings fallback when the counter is unreachable.
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true
    recordView()
      .then((count) => {
        if (active) setViewCount(count)
      })
      .catch(() => {
        // Keep the Settings fallback when the counter is unreachable.
      })
    return () => {
      active = false
    }
  }, [])

  const toggleLike = async () => {
    if (likeBusy) return
    interacted.current = true
    const next = !liked
    setLikePulse((pulse) => pulse + 1)
    setLikeError('')
    setLiked(next)
    setLikeCount((count) =>
      count === null ? count : Math.max(0, count + (next ? 1 : -1)),
    )
    setLikeBusy(true)
    try {
      const state = await saveLike(next)
      setLikeCount(state.count)
      setLiked(state.liked)
      writeLiked(state.liked)
    } catch (error) {
      setLiked(!next)
      setLikeCount((count) =>
        count === null ? count : Math.max(0, count + (next ? -1 : 1)),
      )
      setLikeError(
        error instanceof Error && /Too many|unavailable/.test(error.message)
          ? error.message
          : 'Could not save your like. Try again.',
      )
    } finally {
      setLikeBusy(false)
    }
  }

  const stats = [
    ...(viewFallback
      ? [
          {
            label: 'Views',
            value:
              viewCount === null
                ? viewFallback
                : viewCount.toLocaleString(),
            display: statText(viewCount, viewFallback, animatedViews),
          },
        ]
      : []),
    {
      label: 'Projects',
      value: projects.length.toLocaleString(),
      display: (animatedProjects ?? projects.length).toLocaleString(),
    },
    ...(likeFallback
      ? [
          {
            label: 'Likes',
            value:
              likeCount === null ? likeFallback : likeCount.toLocaleString(),
            display: statText(likeCount, likeFallback, animatedLikes),
          },
        ]
      : []),
  ]

  const openLightbox =
    (content: Exclude<LightboxContent, null>) =>
    (event: React.MouseEvent<HTMLButtonElement>) => {
      setTrigger(event.currentTarget)
      setLightbox(content)
    }

  return (
    <S.HeroSection aria-labelledby="profile-name">
      <S.CoverBleed data-intro-reveal="hero-cover">
        <S.CoverButton
          type="button"
          aria-haspopup="dialog"
          aria-label="Open cover image"
          onClick={openLightbox('cover')}
        >
          <S.Cover $photo aria-hidden="true" />
        </S.CoverButton>
      </S.CoverBleed>
      <S.ProfileRow data-intro-reveal="hero-profile">
        <S.AvatarButton
          type="button"
          aria-haspopup="dialog"
          aria-label="Open profile image"
          onClick={openLightbox('avatar')}
        >
          <S.Avatar $logo src={avatar} alt="" aria-hidden="true" />
          <S.OnlineDot title="Active" aria-hidden="true">
            <S.OnlinePulse aria-hidden="true" />
          </S.OnlineDot>
        </S.AvatarButton>
        <S.Identity>
          <S.Intro>
            <S.Name id="profile-name">
              {site.name}
            </S.Name>
            <S.Bio>{getSection('home', 'hero').title}</S.Bio>
          </S.Intro>
          {stats.length > 0 && (
            <S.Stats $row>
              {stats.map((stat) => (
                <S.Stat key={stat.label}>
                  <S.StatLabel>{stat.label}</S.StatLabel>
                  <S.StatCount
                    aria-live={stat.label === 'Likes' ? 'polite' : undefined}
                  >
                    <span aria-hidden="true">{stat.display}</span>
                    <VisuallyHidden>{stat.value}</VisuallyHidden>
                  </S.StatCount>
                </S.Stat>
              ))}
            </S.Stats>
          )}
        </S.Identity>
        <S.Actions>
          <S.ContactButton to="/contact">
            <Phone size={18} strokeWidth={2} aria-hidden="true" />
            Contact
          </S.ContactButton>
          <S.ProjectsButton to="/projects">
            <FolderKanban size={18} strokeWidth={2} aria-hidden="true" />
            Projects
          </S.ProjectsButton>
          <S.LikeButton
            type="button"
            $liked={liked}
            aria-pressed={liked}
            aria-busy={likeBusy || undefined}
            aria-label={liked ? 'Unlike' : 'Like'}
            title={liked ? 'Unlike' : 'Like'}
            onClick={toggleLike}
          >
            <S.LikeIcon key={likePulse} $pulse={likePulse > 0}>
              <ThumbsUp size={20} strokeWidth={2} aria-hidden="true" />
            </S.LikeIcon>
          </S.LikeButton>
          {likeError && (
            <VisuallyHidden>
              <span role="status">{likeError}</span>
            </VisuallyHidden>
          )}
        </S.Actions>
      </S.ProfileRow>
      <TeamStrip />

      {lightbox && (
        <Lightbox
          bare
          hideClose
          title={lightbox === 'cover' ? 'Cover image' : 'Profile image'}
          caption={lightbox === 'cover' ? 'Ordacy cover artwork' : 'Ordacy logo'}
          onClose={() => setLightbox(null)}
          returnFocusTo={trigger}
        >
          {lightbox === 'cover' ? (
            <S.LightboxCover
              $photo
              role="img"
              aria-label="Ordacy cover artwork"
            />
          ) : (
            <S.LightboxImage src={avatar} alt="Ordacy logo" />
          )}
        </Lightbox>
      )}
    </S.HeroSection>
  )
}
