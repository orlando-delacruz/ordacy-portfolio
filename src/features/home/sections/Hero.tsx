import { useEffect, useRef, useState } from 'react'
import { FolderKanban, Phone, ThumbsUp } from 'lucide-react'
import { useAppTheme } from '@/app/theme-context'
import { useIntroDone } from '@/app/useIntroDone'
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
const STATS_WAIT_MS = 5000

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

type HeroStat = {
  label: string
  total: number | null
  fallback: string
}

/** Mounted with the other stats, so every counter starts in the same frame. */
function StatValue({ stat }: { stat: HeroStat }) {
  const animated = useCountUp(stat.total)
  const display =
    stat.total === null
      ? stat.fallback
      : (animated ?? stat.total).toLocaleString()
  const total =
    stat.total === null ? stat.fallback : stat.total.toLocaleString()

  return (
    <S.StatCount aria-live={stat.label === 'Likes' ? 'polite' : undefined}>
      <span aria-hidden="true">{display}</span>
      <VisuallyHidden>{total}</VisuallyHidden>
    </S.StatCount>
  )
}

/** Filled brand seal with a check, modeled on verified profile badges. */
function VerifiedBadge() {
  return (
    <S.VerifiedBadge role="img" aria-label="Verified" title="Verified">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12z"
        />
        <path
          d="M8 12.4l2.7 2.7 5.7-5.7"
          fill="none"
          stroke="var(--verified-check)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </S.VerifiedBadge>
  )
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
  const [statsReady, setStatsReady] = useState(false)
  const interacted = useRef(false)
  // Remounts the icon so the pop animation restarts on every click.
  const [likePulse, setLikePulse] = useState(0)
  const introDone = useIntroDone()

  const avatar = theme === 'dark' ? darkAvatar : lightAvatar
  const viewFallback = site.profileStats.views.trim()
  const likeFallback = site.profileStats.likes.trim()
  const statsRevealed = statsReady && introDone
  const stats: HeroStat[] = [
    ...(viewFallback
      ? [
          {
            label: 'Views',
            total: viewCount ?? parseCount(viewFallback),
            fallback: viewFallback,
          },
        ]
      : []),
    {
      label: 'Projects',
      total: projects.length,
      fallback: projects.length.toLocaleString(),
    },
    ...(likeFallback
      ? [
          {
            label: 'Likes',
            total: likeCount ?? parseCount(likeFallback),
            fallback: likeFallback,
          },
        ]
      : []),
  ]

  useEffect(() => {
    let active = true
    let finished = false

    const finish = () => {
      if (!active || finished) return
      finished = true
      window.clearTimeout(timer)
      setStatsReady(true)
    }

    // Cap the wait so a stuck counter can never hold the skeleton. Once the
    // cap passes, keep the fallback: a late response must not move one stat
    // after the row has already been revealed.
    const timer = window.setTimeout(finish, STATS_WAIT_MS)

    const likes = getLikes()
      .then((state) => {
        if (!active || finished || interacted.current) return
        setLikeCount(state.count)
        setLiked(state.liked)
        writeLiked(state.liked)
      })
      .catch(() => {
        // Keep the Settings fallback when the counter is unreachable.
      })

    const views = recordView()
      .then((count) => {
        if (active && !finished) setViewCount(count)
      })
      .catch(() => {
        // Keep the Settings fallback when the counter is unreachable.
      })

    void Promise.allSettled([likes, views]).then(finish)

    return () => {
      active = false
      window.clearTimeout(timer)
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
              <VerifiedBadge />
            </S.Name>
            <S.Bio>{getSection('home', 'hero').title}</S.Bio>
          </S.Intro>
          {stats.length > 0 && (
            <S.Stats $row aria-busy={statsRevealed ? undefined : true}>
              {stats.map((stat) => (
                <S.Stat key={stat.label}>
                  <S.StatLabel>{stat.label}</S.StatLabel>
                  {statsRevealed ? (
                    <StatValue stat={stat} />
                  ) : (
                    <S.StatCount aria-hidden="true">
                      <S.StatPlaceholder />
                    </S.StatCount>
                  )}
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
