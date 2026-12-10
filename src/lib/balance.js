import { useEffect, useState } from 'react'
import wallet from '../data/wallet.json'

/*
 * What's in the wallet, as something that can change during a session.
 * wallet.json is the opening position and nothing more: once a deal goes
 * through, the balance has to move on the card, in the rank the phone is
 * tinted by and in the "what's left after this" line on every sheet. A module
 * store rather than a context because there is exactly one wallet, and every
 * screen that shows it wants the same number.
 */

// The shekel line tracks the token balance at the rate the two opened at, so
// the pair stays consistent without a second source of truth.
const RATE = wallet.fiat / wallet.balance

/*
 * The balance is kept between visits. The wallet's backdrop is chosen by the
 * balance, so remembering the one remembers the other: reopen the app and the
 * card is the ground and the figure it was left on. wallet.json is only where
 * a first visit starts.
 */
const KEY = 'pck-balance'

function remembered() {
  try {
    const raw = window.localStorage.getItem(KEY)
    const saved = Number(raw)
    return raw !== null && Number.isFinite(saved) && saved >= 0 ? Math.round(saved) : null
  } catch {
    return null
  }
}

let balance = (typeof window !== 'undefined' ? remembered() : null) ?? wallet.balance
const listeners = new Set()

listeners.add((value) => {
  try {
    window.localStorage.setItem(KEY, String(value))
  } catch {
    /* private mode or full storage: the balance just won't be remembered */
  }
})

export function getBalance() {
  return balance
}

export function getFiat() {
  return Math.round(balance * RATE)
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function spend(amount) {
  const cost = Math.max(0, Math.round(amount || 0))
  if (!cost) return balance
  balance = Math.max(0, balance - cost)
  for (const listener of listeners) listener(balance)
  return balance
}

/*
 * The same spend, taken slowly. A peer deal lands the buyer back on the wallet
 * and the point of sending them there is to watch the number go down, so the
 * balance walks from the old figure to the new one over a beat or so instead
 * of swapping. Every frame notifies, which is what makes the digits roll.
 */
let counting = false
const countListeners = new Set()

function setCounting(next) {
  if (counting === next) return
  counting = next
  for (const listener of countListeners) listener(counting)
}

/*
 * `settled` is handed in rather than the caller raising the strip itself,
 * because the strip has to wait for the digits. Raised at the moment the walk
 * began, the two played over each other — the card counting itself down
 * behind a banner already saying what it had counted. A receipt comes after
 * the thing it is a receipt for.
 */
function countTo(to, ms, settled) {
  const from = balance
  if (from === to) return
  const start = performance.now()
  setCounting(true)

  function step(now) {
    const t = Math.min(1, (now - start) / ms)
    // Out-cubic: it leaves fast and settles onto the final figure, so the last
    // digit lands rather than creeping.
    const eased = 1 - (1 - t) ** 3
    balance = t >= 1 ? to : Math.round(from + (to - from) * eased)
    for (const listener of listeners) listener(balance)
    if (t < 1) window.requestAnimationFrame(step)
    else {
      setCounting(false)
      // A beat after the last digit lands, so the two are sequential
      // rather than merely not simultaneous.
      window.setTimeout(() => settled?.(), 180)
    }
  }

  window.requestAnimationFrame(step)
}

/*
 * Money moving, announced. The card counting itself up or down is the record
 * of a payment, but you only see it if you are looking at the card — and the
 * one thing a wallet on a phone always does, whatever app you are in, is tell
 * you at the top of the screen that something was paid. The store is where
 * that belongs: every path that moves the balance goes through here, so
 * nothing can move it quietly.
 */
const noteListeners = new Set()
let noteId = 0

export function onMovement(listener) {
  noteListeners.add(listener)
  return () => noteListeners.delete(listener)
}

function announce(way, amount, label) {
  if (!amount) return
  noteId += 1
  const movement = { id: noteId, way, amount, label: label || '' }
  for (const listener of noteListeners) listener(movement)
}

export function spendOver(amount, ms = 1500, label) {
  const cost = Math.max(0, Math.round(amount || 0))
  if (!cost) return
  countTo(Math.max(0, balance - cost), ms, () => announce('out', cost, label))
}

// The same walk upward. A top-up is the one time the number is good news, so
// it gets the same roll rather than appearing fully formed.
export function earnOver(amount, ms = 1500, label) {
  const gain = Math.max(0, Math.round(amount || 0))
  if (!gain) return
  countTo(balance + gain, ms, () => announce('in', gain, label))
}

/*
 * Money that just arrives — an upvote paying out, say. No walk and no wait:
 * it is small and it is not the result of anything the person is looking at,
 * so the digits move at once and the strip says what it was for.
 */
export function credit(amount, label) {
  const gain = Math.max(0, Math.round(amount || 0))
  if (!gain) return balance
  balance += gain
  for (const listener of listeners) listener(balance)
  announce('in', gain, label)
  return balance
}

/*
 * Put the balance at a figure without it being a payment: no strip, no
 * receipt. The wallet's backdrop is chosen by the balance, so when someone
 * steps to another backdrop by hand the figure is moved to match it. A move
 * between neighbouring grounds rolls, a longer one lands at once — a roll
 * across several would run the backdrop through every one in between.
 */
export function setBalance(to, ms = 0) {
  const target = Math.max(0, Math.round(to))
  if (target === balance) return
  if (ms > 0) {
    countTo(target, ms)
    return
  }
  balance = target
  for (const listener of listeners) listener(balance)
}

export function useCounting() {
  const [value, setValue] = useState(counting)
  useEffect(() => {
    countListeners.add(setValue)
    return () => countListeners.delete(setValue)
  }, [])
  return value
}

export function earn(amount) {
  const gain = Math.max(0, Math.round(amount || 0))
  if (!gain) return balance
  balance += gain
  for (const listener of listeners) listener(balance)
  return balance
}

export function useBalance() {
  const [value, setValue] = useState(balance)
  useEffect(() => subscribe(setValue), [])
  return value
}
