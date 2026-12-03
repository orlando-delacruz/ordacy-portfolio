import { useSyncExternalStore } from 'react'
import { isIntroDone, subscribeIntroDone } from './boot'

/** True once the entry intro has finished or been skipped for this load. */
export function useIntroDone() {
  return useSyncExternalStore(subscribeIntroDone, isIntroDone, () => true)
}
