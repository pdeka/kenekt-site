import Link from 'next/link'
import EstateMap from '@/components/EstateMap'

// Shared by the webinar landing page and its thank-you page

// Enough map tiles to reach the footer on the longest (phone) layout; extras are clipped
const MAP_TILES = 10

/**
 * The estate map runs the full length of the page: tiles stacked down it, every other one
 * mirrored so the roads carry on across each join.
 */
export function LandingMap({ id }) {
  return (
    <div className="lp-bg" aria-hidden="true">
      {Array.from({ length: MAP_TILES }, (_, n) => (
        <EstateMap key={n} id={`${id}-${n}`} className="estate-map" fit="xMaxYMin slice" />
      ))}
    </div>
  )
}

/** Stripped-down header: the page has one job, so no menu to wander off through. */
export function LandingHeader() {
  return (
    <header className="lp-nav shell">
      <Link className="brand" href="/">
        <img src="/assets/logo/kenekt-mark-on-yellow.svg" alt="Kenekt home" width={48} height={48} />
      </Link>
      <a className="pill pill-dark" href="https://wa.me/61420984257" target="_blank" rel="noopener">
        WhatsApp us
        <lord-icon
          src="https://cdn.lordicon.com/lzhauhfx.json"
          trigger="hover"
          state="hover-pinch"
          colors="primary:#4be1ec,secondary:#cb5eee"
          stroke="bold"
          style={{ width: 24, height: 24 }}
        ></lord-icon>
      </a>
    </header>
  )
}
