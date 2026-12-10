import { useEffect } from 'react'
import { credit } from './balance.js'
import { playCoin } from './sound.js'

/*
 * Upvotes other people give your posts, paid 1 PCK each. There is no server to
 * hear them from, so this stands in for one, and it is kept slow: while the
 * app is open one lands every one to five minutes, never more than one a
 * minute, and says so with a strip at the top and a soft chime. While the app
 * is hidden — tab in the background, phone locked — they pile up instead, and
 * on the way back in they are paid and told as one line ("12 upvotes while you
 * were away"). Nothing you do to somebody else's post pays or notifies you.
 */
// While the app is open: one upvote every MIN_GAP to MAX_GAP.
export const MIN_GAP = 60 * 1000
export const MAX_GAP = 5 * 60 * 1000
// While nobody is looking they land at the same pace — about one every three
// minutes — and are totted up on the way back in.
const AWAY_EVERY = (MIN_GAP + MAX_GAP) / 2
const AWAY_CAP = 30
const AWAY_MIN = MIN_GAP

const listeners = new Set()

// The feed hangs the like count of your newest post off these, so the number
// under the peck keeps up with the PCK. `count` is how many just landed.
export function onUpvoted(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function land(count, label) {
  credit(count, label)
  playCoin()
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
