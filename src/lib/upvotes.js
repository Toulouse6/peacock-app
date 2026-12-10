import { useEffect } from 'react'
import { credit } from './balance.js'

/*
 * Upvotes other people give your posts, paid 1 PCK each. Nothing is announced
 * while the app is open and you are using it: your own pecks on your own
 * posts say so where they happen (see FeedScreen), and nothing you do to
 * somebody else's post pays or notifies you. What this adds is the time you
 * are away. There is no server to hear from, so it stands in for one: while
 * the app is hidden — tab in the background, phone locked — upvotes pile up,
 * and on the way back in they are paid and told as one line ("12 upvotes
 * while you were away").
 */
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
    let leftAt = document.visibilityState === 'hidden' ? Date.now() : 0

    function onVisibility() {
      if (document.visibilityState === 'hidden') {
        leftAt = Date.now()
        return
      }
      const count = leftAt ? awayUpvotes(Date.now() - leftAt) : 0
      leftAt = 0
      if (count) {
        land(count, count === 1 ? 'Upvote while you were away' : 'Upvotes while you were away')
      }
    }

    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])
}
