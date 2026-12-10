import { useEffect, useRef, useState } from 'react'

/*
 * Dark or light, and the one gesture that changes it: two taps on your own
 * portrait on the wallet. The choice is remembered. It is written on the root
 * element as soon as this file loads, so the first paint is already in the
 * right mode rather than flashing dark and then switching.
 */
const KEY = 'pck-theme'
const listeners = new Set()

function read() {
  try {
    return window.localStorage.getItem(KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

let theme = typeof window === 'undefined' ? 'dark' : read()

function apply() {
  document.documentElement.dataset.theme = theme
}

if (typeof window !== 'undefined') apply()

export function toggleTheme() {
  theme = theme === 'light' ? 'dark' : 'light'
  apply()
  try {
    window.localStorage.setItem(KEY, theme)
  } catch {
    // Remembering is a courtesy.
  }
  for (const listener of listeners) listener(theme)
}

export function useTheme() {
  const [value, setValue] = useState(theme)
  useEffect(() => {
    listeners.add(setValue)
    return () => listeners.delete(setValue)
  }, [])
  return value
}

/*
 * A double tap, from pointer events rather than `dblclick`: touch screens do
 * not reliably send that one for a plain element, and this reads the same
 * with a mouse, a finger or a pen. Two releases inside the window count.
 */
const WINDOW_MS = 380

export function useDoubleTap(onDouble) {
  const last = useRef(0)
  return {
    onPointerUp() {
      const now = Date.now()
      if (now - last.current <= WINDOW_MS) {
        last.current = 0
        onDouble()
      } else {
        last.current = now
      }
    },
  }
}
