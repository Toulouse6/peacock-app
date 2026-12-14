import { getBalance, subscribe, useBalance } from './balance.js'
import { assetUrl } from './format.js'

/*
 * The wallet's six grounds, in the order a balance earns them: midnight
 * blue-black, emerald black, aubergine black, soft black, bone and gold. Each
 * has a file of its own so a changed ground is never served from a cached
 * copy of the one it replaced.
 */
export const CRYSTALS = [
  'photos/wallet-plume-midnight-v5.jpg',
  'photos/wallet-plume-emerald-v4.jpg',
  'photos/wallet-plume-aubergine-v4.jpg',
  'photos/wallet-plume-softblack.jpg',
  'photos/wallet-plume-chalk.jpg',
  // The top of the ladder: the plume in gold, which nothing but a five-figure
  // balance reaches.
  'photos/wallet-plume-gold-v2.jpg',
]

export const CHALK = 4
export const GOLD = 5

/*
 * Where each ground starts, read from the top down so the richest threshold a
 * balance clears is the one that takes it.
 */
const SKIN_STEPS = [
  { from: 10000, skin: GOLD },
  { from: 8000, skin: CHALK },
  { from: 6500, skin: 3 },
  { from: 5000, skin: 2 },
  { from: 2000, skin: 1 },
]

export function skinForBalance(balance) {
  const step = SKIN_STEPS.find((entry) => balance > entry.from)
  return step ? step.skin : 0
}

/*
 * The ground the headers and the loading screen stand on: whatever the wallet
 * is on, except the gold, which they leave for the bone below it. The bone is
 * the pale one, so everything lettered over it goes ink.
 */
export function headerSkin(balance) {
  const skin = skinForBalance(balance)
  return skin === GOLD ? CHALK : skin
}

/*
 * What each picture is let through over. At the strength it is shown at, the
 * picture is only part of what is seen; the rest is the colour under it, so
 * that colour has to belong to the ground too or every ground reads as the
 * first one's blue. Top, middle and foot of the ground, darkest last. The
 * midnight is the icon's own blue; the bone is one flat silver.
 */
const BASES = [
  ['#1f2c39', '#131d2b', '#08101d'],
  ['#12362c', '#0d2a23', '#06130f'],
  ['#2b1a3f', '#211433', '#0e0716'],
  ['#1b1b1d', '#131315', '#070708'],
  ['#c9ccd2', '#c9ccd2', '#c9ccd2'],
]

function ground(balance) {
  const skin = headerSkin(balance)
  const [g1, g2, g3] = BASES[skin]
  return {
    art: assetUrl(CRYSTALS[skin]),
    pale: skin === CHALK,
    // On the bone, with the gold wallet behind it: the lettering takes the
    // gold's own grain instead of ink. `leaf` is that grain, to be laid under
    // a dark tint wherever the lettering is painted.
    gold: skinForBalance(balance) === GOLD,
    leaf: assetUrl(CRYSTALS[GOLD]),
    vars: { '--g1': g1, '--g2': g2, '--g3': g3 },
  }
}

export function useHeaderGround() {
  return ground(useBalance())
}

// Asked for as soon as the app loads, so a header or the loading screen never
// shows up first and gets its ground a moment later.
export function preloadHeaderGround() {
  if (typeof window === 'undefined') return
  new window.Image().src = ground(getBalance()).art
}

/*
 * The ground's colours, as variables on the page itself, so the loading
 * screen, the headers and the strip behind each body all read one place and
 * move together when the balance does.
 */
function applyGround(balance) {
  const { vars } = ground(balance)
  for (const [name, value] of Object.entries(vars)) {
    document.documentElement.style.setProperty(name, value)
  }
}

if (typeof document !== 'undefined') {
  applyGround(getBalance())
  subscribe(applyGround)
}
