import { useEffect, useLayoutEffect, useRef } from 'react'
import {
  Check as CheckIcon,
  Code,
  FileText,
  Rocket,
  Search,
  SkipForward,
} from 'lucide-react'
import { BrandLogo } from '@/components/navigation/Wordmark'
import { hideBootVeil, markIntroSeen, whenAppReady } from './boot'
import * as S from './styles/boot-intro.styled'

const EASE = 'cubic-bezier(0.2, 0, 0, 1)'
const EXIT_EASE = 'cubic-bezier(0.76, 0, 0.24, 1)'

const words = ['Build', 'Better.', 'Grow', 'Further.']

const steps = [
  { label: 'Discovery', icon: Search },
  { label: 'Scope', icon: FileText },
  { label: 'Build', icon: Code },
  { label: 'Handover', icon: Rocket },
]

export function BootIntro({ onDone }: { onDone: () => void }) {
  const stageRef = useRef<HTMLDivElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLSpanElement>(null)
  const flyRef = useRef<HTMLSpanElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLSpanElement>(null)
  const statusRef = useRef<HTMLSpanElement>(null)
  const skipButtonRef = useRef<HTMLButtonElement>(null)
  const skipRef = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    hideBootVeil()
    document.documentElement.classList.add('is-booting')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.documentElement.classList.remove('is-booting')
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    let finished = false
    const timers: number[] = []
    const animations: Animation[] = []

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timers.push(window.setTimeout(resolve, ms))
      })

    const play = (
      element: Element | null,
      frames: Keyframe[],
      options: KeyframeAnimationOptions,
    ) => {
      if (!element) return
      animations.push(
        element.animate(frames, { fill: 'both', ...options }),
      )
    }

    const finishNow = (focusMain = false) => {
      if (finished) return
      finished = true
      cancelled = true
      timers.forEach((timer) => window.clearTimeout(timer))
      animations.forEach((animation) => animation.cancel())
      markIntroSeen()
      document.documentElement.classList.remove('is-booting')
      onDone()
      if (focusMain) {
        requestAnimationFrame(() => {
          document.getElementById('main-content')?.focus()
        })
      }
    }

    skipRef.current = () => finishNow(true)

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finishNow(true)
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') finishNow(false)
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMotion = () => {
      if (motion.matches) finishNow(false)
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onVisibility)
    motion.addEventListener('change', onMotion)

    void (async () => {
      await Promise.race([document.fonts.ready, wait(300)])
      if (cancelled) return

      const nodes = Array.from(
        stageRef.current?.querySelectorAll<HTMLElement>('[data-step]') ?? [],
      )
      const cards = nodes.map((node) =>
        node.querySelector<HTMLElement>('[data-card]'),
      )
      const checks = nodes.map((node) =>
        node.querySelector<HTMLElement>('[data-check]'),
      )

      play(
        markRef.current,
        [
          { opacity: 0, transform: 'scale(0.9)' },
          { opacity: 1, transform: 'scale(1)' },
        ],
        { duration: 480, easing: EASE },
      )
      play(
        stageRef.current?.querySelector('[data-eyebrow]') ?? null,
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 440, delay: 100, easing: EASE },
      )
      play(
        statusRef.current,
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 340, delay: 460 },
      )
      play(
        trackRef.current,
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: 520, delay: 460, easing: EASE },
      )

      stageRef.current
        ?.querySelectorAll<HTMLElement>('[data-word]')
        .forEach((word, index) => {
          play(
            word,
            [
              { transform: 'translateY(112%)' },
              { transform: 'translateY(0)' },
            ],
            {
              duration: 720,
              delay: 140 + index * 55,
              easing: EASE,
            },
          )
        })

      nodes.forEach((node, index) => {
        play(
          node,
          [
            { opacity: 0, transform: 'translateY(8px) scale(0.86)' },
            { opacity: 1, transform: 'translateY(0) scale(1)' },
          ],
          {
            duration: 360,
            delay: 500 + index * 65,
            easing: EASE,
          },
        )
      })

      await wait(680)
      if (cancelled) return

      const trackWidth = trackRef.current?.offsetWidth ?? 0

      play(
        dotRef.current,
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 160 },
      )
      play(
        dotRef.current,
        [
          { transform: 'translateX(0)' },
          { transform: `translateX(${trackWidth}px)` },
        ],
        {
          duration: 900,
          delay: 160,
          easing: 'cubic-bezier(0.45, 0, 0.55, 1)',
        },
      )

      nodes.forEach((node, index) => {
        timers.push(
          window.setTimeout(() => {
            node.classList.add('is-done')
            play(
              checks[index],
              [
                { opacity: 0, transform: 'scale(0.3)' },
                { opacity: 1, transform: 'scale(1)' },
              ],
              { duration: 260, easing: EASE },
            )
            play(
              cards[index],
              [
                { transform: 'scale(1)' },
                { transform: 'scale(1.06)' },
                { transform: 'scale(1)' },
              ],
              { duration: 300, easing: EASE },
            )
          }, 160 + index * 300),
        )
      })

      await wait(1180)
      if (cancelled) return

      if (statusRef.current) statusRef.current.textContent = 'Ready.'
      await wait(420)
      if (cancelled) return

      // Hold the finished frame until the rail/top bar exists to receive the
      // mark; on a slow API this replaces the old blank pre-hydration wait.
      // The cap prevents a broken app from holding the intro forever.
      await Promise.race([whenAppReady(), wait(10000)])
      if (cancelled) return

      const markRect = markRef.current?.getBoundingClientRect()
      const target = Array.from(
        document.querySelectorAll<HTMLElement>('[data-boot-target]'),
      ).find((element) => element.getClientRects().length > 0)
      const targetRect = target?.getBoundingClientRect()
      const fly = flyRef.current

      if (skipButtonRef.current) {
        skipButtonRef.current.style.pointerEvents = 'none'
        play(
          skipButtonRef.current,
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 200, easing: 'linear' },
        )
      }

      // Clear the intro stage while the backdrop still covers the page, then
      // reveal the shell. This avoids the title and pipeline ghosting over the
      // page during the handoff.
      play(
        stageRef.current,
        [{ opacity: 1 }, { opacity: 0 }],
        { duration: 240, easing: 'linear' },
      )
      await wait(240)
      if (cancelled) return

      document.documentElement.classList.remove('is-booting')

      if (markRect && targetRect && fly) {
        fly.style.left = `${markRect.left}px`
        fly.style.top = `${markRect.top}px`
        fly.style.width = `${markRect.width}px`
        fly.style.height = `${markRect.height}px`
        fly.style.opacity = '1'
        markRef.current?.style.setProperty('opacity', '0')

        play(
          fly,
          [
            { transform: 'translate(0, 0) scale(1)' },
            {
              transform: `translate(${targetRect.left - markRect.left}px, ${
                targetRect.top - markRect.top
              }px) scale(${targetRect.width / markRect.width})`,
            },
          ],
          { duration: 560, easing: EXIT_EASE },
        )
        play(
          backdropRef.current,
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 380, easing: 'linear' },
        )

        await wait(580)
        if (cancelled) return
        play(
          fly,
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 140, easing: 'linear' },
        )
        await wait(160)
      } else {
        play(
          backdropRef.current,
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 380, easing: 'linear' },
        )
        await wait(420)
      }

      if (cancelled) return
      finishNow(false)
    })()

    return () => {
      finished = true
      timers.forEach((timer) => window.clearTimeout(timer))
      animations.forEach((animation) => animation.cancel())
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onVisibility)
      motion.removeEventListener('change', onMotion)
      document.documentElement.classList.remove('is-booting')
    }
  }, [onDone])

  return (
    <S.Overlay>
      <S.Backdrop ref={backdropRef} aria-hidden="true" />
      <S.Stage ref={stageRef} aria-hidden="true">
        <S.Lockup>
          <S.Mark ref={markRef}>
            <BrandLogo />
          </S.Mark>
          <S.Eyebrow data-eyebrow>ORDACY</S.Eyebrow>
          <S.Title>
            {words.map((word) => (
              <S.Word key={word}>
                <S.WordInner data-word>{word}</S.WordInner>
              </S.Word>
            ))}
          </S.Title>
        </S.Lockup>

        <S.Pipeline>
          <S.Track ref={trackRef}>
            <S.Dot ref={dotRef} />
          </S.Track>
          {steps.map((step) => {
            const Icon = step.icon

            return (
              <S.Node key={step.label} data-step>
                <S.NodeCardWrap>
                  <S.NodeCard data-card>
                    <Icon size={18} strokeWidth={2} aria-hidden="true" />
                  </S.NodeCard>
                  <S.Check data-check>
                    <CheckIcon size={12} strokeWidth={3} aria-hidden="true" />
                  </S.Check>
                </S.NodeCardWrap>
                <S.NodeLabel>{step.label}</S.NodeLabel>
              </S.Node>
            )
          })}
        </S.Pipeline>

        <S.Status>
          <S.StatusDot aria-hidden="true" />
          <span ref={statusRef}>Preparing the studio</span>
        </S.Status>
      </S.Stage>

      <S.SkipButton
        ref={skipButtonRef}
        type="button"
        onClick={() => skipRef.current?.()}
        aria-label="Skip intro"
      >
        <SkipForward size={16} strokeWidth={2} aria-hidden="true" />
        Skip intro
      </S.SkipButton>

      <S.FlyMark ref={flyRef} aria-hidden="true">
        <BrandLogo />
      </S.FlyMark>
    </S.Overlay>
  )
}
