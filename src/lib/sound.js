/*
 * The small chime that goes with PCK arriving: two soft notes, the second a
 * fifth above the first, each dying away quickly — closer to a coin landing
 * than to an alert. Synthesised rather than shipped as a file, so there is
 * nothing to load and the volume is a single number.
 *
 * Browsers keep audio locked until the person has touched the page once, so
 * the context is made on first use and woken by the first tap anywhere; an
 * upvote that lands before that simply arrives quietly.
 */
const VOLUME = 0.07

let ctx = null

function context() {
  if (ctx) return ctx
  const Ctor = window.AudioContext || window.webkitAudioContext
  if (!Ctor) return null
  ctx = new Ctor()
  return ctx
}

function unlock() {
  const audio = context()
  if (audio && audio.state === 'suspended') audio.resume().catch(() => {})
}

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock)
}

function note(audio, frequency, start, length) {
  const osc = audio.createOscillator()
  const gain = audio.createGain()
  osc.type = 'sine'
  osc.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(VOLUME, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  osc.connect(gain).connect(audio.destination)
  osc.start(start)
  osc.stop(start + length + 0.02)
}

export function playCoin() {
  try {
    const audio = context()
    if (!audio || audio.state !== 'running') return
    const now = audio.currentTime
    note(audio, 988, now, 0.16)
    note(audio, 1480, now + 0.075, 0.34)
  } catch {
    // Sound is a courtesy; never let it break a payout.
  }
}
