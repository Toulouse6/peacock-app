import { useEffect } from 'react'
import { credit } from './balance.js'

/*
 * Upvotes other people give your posts, paid 1 PCK each. There is no server
 * to hear them from, so this stands in for one: while the app is open they
 * arrive now and then, one at a time, and each says so at the top of the
 * phone. While it is not open — the tab hidden, the phone locked — nothing is
 * announced; they pile up, and on the way back in they are paid and told as
 * one line ("12 upvotes while you were away") rather than as twelve strips.
 */
const MIN_GAP = 7000
const MAX_GAP = 16000
// How often an upvote lands while nobody is looking, on average.
const AWAY_EVERY = 9000
const AWAY_CAP = 30
const AWAY_MIN = 5000

const listeners = new Set()

// The feed hangs the like count of your newest post off these, so the number
// under the peck keeps up with the PCK. `count` is how many just landed.
export function onUpvoted(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function land(count, label) {
  credit(count, label)
  for (const listener of listeners) listener(count)
}

export function awayUpvotes(awayMs) {
  if (awayMs < AWAY_MIN) return 0
  return Math.min(AWAY_CAP, Math.max(1, Math.round(awayMs / AWAY_EVERY)))
}

export function useUpvoteNotices() {
  useEffect(() => {
    let timer = 0
    let leftAt = document.visibilityState === 'hidden' ? Date.now() : 0

    function next() {
      window.clearTimeout(timer)
      const gap = MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP)
      timer = window.setTimeout(() => {
        land(1, 'Upvote on your post')
        next()
      }, gap)
    }

    function onVisibility() {
      if (document.visibilityState === 'hidden') {
        window.clearTimeout(timer)
        leftAt = Date.now()
        return
      }
      const count = leftAt ? awayUpvotes(Date.now() - leftAt) : 0
      leftAt = 0
      if (count) {
        land(count, count === 1 ? 'Upvote while you were away' : 'Upvotes while you were away')
      }
      next()
    }

    if (!leftAt) next()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
}
