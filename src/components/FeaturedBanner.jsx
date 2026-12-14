import { useEffect, useState } from 'react'
import { assetUrl, earnAmount } from '../lib/format.js'
import { warm } from '../lib/warm.js'
import { Cost } from './Cost.jsx'
import { TokenMark } from './TokenMark.jsx'

export function FeaturedBanner({ items, onSelect, caption }) {
  const [index, setIndex] = useState(0)
  const current = items[index]

  // Every slide of this banner, asked for now rather than as each comes up.
  useEffect(() => {
    warm(items.map((item) => item.banner || item.image))
  }, [items])

  useEffect(() => {
    if (items.length < 2) return undefined
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % items.length)
    }, 4500)
    return () => window.clearInterval(timer)
  }, [items.length])

  if (!current) return null

  return (
    <div className="feature-banner">
      <button
        type="button"
        className="feature-slide"
        onClick={() => onSelect(current)}
      >
        {/* Every slide's picture is in the page from the start and the current
            one is shown, so changing slide swaps nothing that has to load. */}
        {items.map((item, itemIndex) => (
          <img
            key={item.id}
            className={`feature-img${itemIndex === index ? ' is-on' : ''}`}
            src={assetUrl(item.banner || item.image)}
            alt=""
            decoding="async"
            fetchpriority={itemIndex === 0 ? 'high' : undefined}
          />
        ))}
        <div className="feature-copy">
          <strong>{current.title}</strong>
          <em>
            {caption ? (
              caption(current)
            ) : (
              <>
                {/* Sign, then currency, then figure — the order the earn
                    plate uses, so the gain reads the same wherever it is
                    quoted. */}
                {current.city} · <Cost item={current} /> · gain +
                <TokenMark />
                {earnAmount(current)}
              </>
            )}
          </em>
        </div>
      </button>
      <div className="feature-dots">
        {items.map((item, itemIndex) => (
          <button
            key={item.id}
            type="button"
            className={itemIndex === index ? 'is-on' : ''}
            aria-label={`Show ${item.title}`}
            onClick={() => setIndex(itemIndex)}
          />
        ))}
      </div>
    </div>
  )
}
