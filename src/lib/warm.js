import events from '../data/events.json'
import products from '../data/products.json'
import remix from '../data/remix.json'
import { assetUrl } from './format.js'

/*
 * The featured banners are one picture at a time, so the next one used to be
 * asked for only at the moment it came up — a gap before it appeared, and the
 * first visit to a screen waited on its first picture. They are all asked for
 * here, as soon as the app loads and while the loading screen is up, so by the
 * time any screen opens they are in the cache and decoded.
 */
const banners = [
  ...events.items.filter((item) => item.featured),
  ...products.items.filter((item) => item.featured),
].map((item) => item.banner || item.image)

export const WARM_PHOTOS = [...banners, remix.cover, 'remix-cover.webp']

const seen = new Set()

export function warm(paths) {
  if (typeof window === 'undefined') return
  for (const path of paths) {
    if (!path || seen.has(path)) continue
    seen.add(path)
    const image = new window.Image()
    image.decoding = 'async'
    image.src = assetUrl(path)
    image.decode?.().catch(() => {})
  }
}

warm(WARM_PHOTOS)
