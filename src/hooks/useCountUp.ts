import { useEffect, useRef, useState } from 'react'

const COUNT_UP_MS = 800

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const easeOutCubic = (value: number) => 1 - (1 - value) ** 3

/**
 * Eases a displayed number toward `target`. Returns null when there is
 * nothing to show; reduced-motion visitors jump straight to the target.
 * Only the first mount animates: later target changes (a like, a late
 * response) land immediately instead of replaying the count-up.
 */
export function useCountUp(target: number | null): number | null {
  const [display, setDisplay] = useState<number | null>(
    target === null ? null : 0,
  )
  const current = useRef(display)
  const frame = useRef<number | null>(null)
  const finished = useRef(false)

  useEffect(() => {
    // Even immediate jumps go through a frame: React forbids synchronous
    // setState in an effect, and a frame keeps the animation cancellable.
    const jump = (value: number | null) => {
      current.current = value
      frame.current = requestAnimationFrame(() => {
        frame.current = null
        setDisplay(value)
      })
    }

    if (target === null) {
      jump(null)
    } else {
      const from = current.current ?? 0
      if (finished.current || from === target || prefersReducedMotion()) {
        finished.current = true
        jump(target)
      } else {
        const started = performance.now()
        const tick = (now: number) => {
          // The first frame timestamp can precede the effect's start clock.
          const progress = Math.min(
            1,
            Math.max(0, (now - started) / COUNT_UP_MS),
          )
          const next = Math.round(
            from + (target - from) * easeOutCubic(progress),
          )
          current.current = next
          setDisplay(next)
          if (progress < 1) {
            frame.current = requestAnimationFrame(tick)
          } else {
            finished.current = true
            current.current = target
            setDisplay(target)
            frame.current = null
          }
        }
        frame.current = requestAnimationFrame(tick)
      }
    }

    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current)
      frame.current = null
    }
  }, [target])

  return display
}
