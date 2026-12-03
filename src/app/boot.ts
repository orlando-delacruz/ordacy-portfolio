const INTRO_SEEN_KEY = 'ordacy-intro-seen'

let appReady = false
let notifyAppReady: (() => void) | null = null

/** Released by the app shell once the rail and page are mounted. */
export function markAppReady() {
  appReady = true
  notifyAppReady?.()
  notifyAppReady = null
}

/** The intro holds on its final frame until the shell can receive the mark. */
export function whenAppReady(): Promise<void> {
  if (appReady) return Promise.resolve()
  return new Promise((resolve) => {
    notifyAppReady = resolve
  })
}

let introDone = false
const introDoneListeners = new Set<() => void>()

/** Released when the entry intro finishes or is skipped for this load. */
export function markIntroDone() {
  if (introDone) return
  introDone = true
  introDoneListeners.forEach((listener) => listener())
  introDoneListeners.clear()
}

export function isIntroDone() {
  return introDone
}

export function subscribeIntroDone(listener: () => void) {
  introDoneListeners.add(listener)
  return () => {
    introDoneListeners.delete(listener)
  }
}

/**
 * The intro is a first-visit home experience: skip it for deep links, reduced
 * motion, background tabs, and repeat loads in the same tab. It runs at every
 * viewport size. `?intro=1` forces a replay, `?intro=0` suppresses it.
 */
export function shouldPlayIntro(): boolean {
  const params = new URLSearchParams(window.location.search)
  if (params.get('intro') === '0') return false
  if (window.location.pathname !== '/' || window.location.hash) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return false
  }
  if (document.visibilityState === 'hidden') return false
  if (params.get('intro') === '1') return true

  try {
    if (window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1') return false
  } catch {
    // Storage unavailable: fall through and play once per load.
  }

  const navigation = performance.getEntriesByType('navigation')[0] as
    | PerformanceNavigationTiming
    | undefined
  return navigation?.type !== 'back_forward'
}

export function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    // The next load simply plays again when storage is unavailable.
  }
}

/** Hides the inline pre-hydration veil, if this load painted one. */
export function hideBootVeil() {
  const veil = document.getElementById('boot-veil')
  if (!veil) return
  veil.classList.add('is-hidden')
  document.documentElement.classList.remove('boot-veil-on')
}
