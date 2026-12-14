/*
 * The wallet's five grounds, in the order a balance earns them: midnight
 * blue-black, emerald black, aubergine black, soft black and bone. Each
 * has a file of its own so a changed ground is never served from a cached
 * copy of the one it replaced.
 */
export const CRYSTALS = [
  'photos/wallet-plume-midnight-v5.jpg',
  'photos/wallet-plume-emerald-v4.jpg',
  'photos/wallet-plume-aubergine-v4.jpg',
  'photos/wallet-plume-softblack.jpg',
  'photos/wallet-plume-chalk.jpg',
]

export const CHALK = 4

/*
 * Where each ground starts, read from the top down so the richest threshold a
 * balance clears is the one that takes it.
 */
const SKIN_STEPS = [
  { from: 8000, skin: CHALK },
  { from: 6500, skin: 3 },
  { from: 5000, skin: 2 },
  { from: 2000, skin: 1 },
]

export function skinForBalance(balance) {
  const step = SKIN_STEPS.find((entry) => balance > entry.from)
  return step ? step.skin : 0
}
