import { assetUrl } from '../lib/format.js'
import { addPass } from '../lib/passes.js'
import { PassCode } from './PassCode.jsx'

const GIFT_MASKS = {
  pour: 'icons/first-pour.png',
  afters: 'icons/afters-bracelet.png',
}

function GiftIcon({ id }) {
  if (GIFT_MASKS[id]) {
    return (
      <span
        className={`gift-icon is-mask${id === 'afters' ? ' is-afters' : ''}`}
        style={{ '--icon': `url("${assetUrl(GIFT_MASKS[id])}")` }}
        aria-hidden="true"
      />
    )
  }

  const pen = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }

  const mark = {
    // Skip the door: the velvet rope between two stanchions, which is what
    // the door staff unhook for you.
    door: (
      <>
        <circle {...pen} cx="3.5" cy="3.6" r="1.05" />
        <path {...pen} d="M3.5 4.7V13M2 13h3" />
        <circle {...pen} cx="12.5" cy="3.6" r="1.05" />
        <path {...pen} d="M12.5 4.7V13M11 13h3" />
        <path {...pen} d="M3.8 6.2Q8 12 12.2 6.2" />
      </>
    ),
    // VIP pass: the word itself, set the way the cab's is.
    greenroom: (
      <text
        x="8"
        y="11.2"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="var(--font-ui), sans-serif"
        fontSize="8"
        fontWeight="700"
        letterSpacing="0.3"
      >
        VIP
      </text>
    ),
    // Plus one: a ticket with a plus on it — one more way in.
    plusone: (
      <>
        <path
          {...pen}
          d="M1.8 4.4h12.4v2.5a1.4 1.4 0 0 0 0 2.6v2.5H1.8V9.5a1.4 1.4 0 0 0 0-2.6z"
        />
        <path {...pen} d="M8 6.4v3.8M6.1 8.3h3.8" />
      </>
    ),
    // Scooter / bike credits: the road helmet you are lent with the ride.
    // Drawn on a 24 grid — the shell is solid with the vents cut through it.
    scooter: (
      <>
        <mask
          id="helmet-vents"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="24"
          height="24"
        >
          <rect width="24" height="24" fill="#fff" />
          <path
            d="M9.6 12.4 12 7M13.4 12.4 15 8"
            fill="none"
            stroke="#000"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </mask>
        <path
          fill="currentColor"
          mask="url(#helmet-vents)"
          d="M1.6 15.4C2.4 10 6.2 6 11 4.6c3.6-1 7.2 0 9.4 3.2 1.2 1.7 1.8 3.6 1.9 5.6l.1 1.9c0 .5-.4.8-.9.8h-6.3c-.9 0-1.5-.6-2.2-1.2-1-.8-2-1.1-3.1-1.1-1.5 0-2.6.9-3.4 1.9z"
        />
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          d="M13.2 17.4c.4 1.8 1.6 2.8 3.6 2.8"
        />
      </>
    ),
    cab: (
      <text
        x="17"
        y="11.2"
        textAnchor="middle"
        fill="currentColor"
        stroke="none"
        fontFamily="var(--font-ui), sans-serif"
        fontSize="8"
        fontWeight="700"
        letterSpacing="0.4"
      >
        TAXI
      </text>
    ),
  }[id]

  const word = id === 'cab'

  return (
    <svg
      className={`gift-icon${word ? ' is-word' : ''}`}
      viewBox={word ? '0 0 34 16' : id === 'scooter' ? '0 0 24 24' : '0 0 16 16'}
      aria-hidden="true"
    >
      {mark}
    </svg>
  )
}

/*
 * How many of the category you are holding, as a bar that runs further the
 * more you have. The length is the count itself, not a share of it — one is
 * a stub, ten fills the cell — so two rows can be compared by their ends
 * without reading either number.
 */
const CHARGE_FULL = 10

function ChargeBar({ count }) {
  const held = Math.max(0, Number(count) || 0)
  const run = Math.min(held, CHARGE_FULL) / CHARGE_FULL

  return (
    <b
      className={`gift-charge${held === 0 ? ' is-spent' : ''}`}
      style={{ '--charge': run }}
      aria-label={`${held} left`}
    >
      <i />
    </b>
  )
}

export function RiderRow({ gift, count, open, lit, onHover, onToggle, onGranted }) {
  function onKeyDown(event) {
    if (event.target !== event.currentTarget) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onToggle()
  }

  return (
    <li
      className={`${open ? 'is-open' : ''} ${lit ? 'is-lit' : ''}`.trim()}
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onPointerEnter={() => onHover(gift.id)}
      onPointerLeave={() => onHover(null)}
      onClick={onToggle}
      onKeyDown={onKeyDown}
    >
      {/* The mark is a way of coming by another one. A night hands these out
          as it goes — a second drink, one more ride — so pressing the perk's
          own icon adds one to the holding without opening the row, and the
          bar beside it runs a step further. */}
      <button
        type="button"
        className="gift-add"
        aria-label={`Add one ${gift.label}`}
        onClick={(event) => {
          event.stopPropagation()
          addPass(gift)
        }}
      >
        <GiftIcon id={gift.id} />
      </button>
      <em>{gift.label}</em>
      <ChargeBar count={count} />
      {open ? <p className="gift-tip">{gift.hint}</p> : null}
      {open ? <PassCode gift={gift} onGranted={onGranted} /> : null}
    </li>
  )
}
