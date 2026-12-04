/** Top-down subdivision plan of a land release: lot blocks between streets, available lots in orange, open space and a creek; used behind the land developers hero and, `wide`, across the map divider. */
const LOT_W = 38
const LOT_H = 19
const ROAD = 26
const PITCH = LOT_W * 2 + ROAD
const TIERS = [
  { y: 40, rows: 8 },
  { y: 218, rows: 9 },
  { y: 415, rows: 8 },
  { y: 593, rows: 8 },
]
// The divider is a thin full-width strip, so it needs columns from the left edge and a tier above the release
const LAYOUTS = {
  hero: { x0: 520, cols: 10, tiers: TIERS },
  wide: { x0: -200, cols: 17, tiers: [...TIERS, { y: -138, rows: 8 }] },
}
// Blocks left out for the park and the open space beside it
const SKIP = new Set(['4-3', '5-3'])
// Lots that are always shown available, so the pings land on them
const PINGED = [
  [6, 1, 3, 0],
  [3, 2, 5, 1],
  [8, 0, 4, 1],
]

const isAvailable = (i, t, r, c) =>
  PINGED.some((p) => p.join() === [i, t, r, c].join()) || (i * 31 + t * 17 + r * 7 + c * 13) % 11 < 1

function layBlocks({ x0, cols, tiers }) {
  const blocks = []
  for (let i = 0; i < cols; i++) {
    // Nudge each column so block ends step like a real estate rather than a grid
    const dy = Math.round(Math.sin(i * 0.9) * 10)
    tiers.forEach((tier, t) => {
      if (SKIP.has(`${i}-${t}`)) return
      blocks.push({ i, t, x: x0 + i * PITCH, y: tier.y + dy, rows: tier.rows })
    })
  }
  return blocks
}

const BLOCKS = { hero: layBlocks(LAYOUTS.hero), wide: layBlocks(LAYOUTS.wide) }

const lotCentre = (blocks, [i, t, r, c]) => {
  const b = blocks.find((b) => b.i === i && b.t === t)
  return { cx: b.x + c * LOT_W + LOT_W / 2, cy: b.y + r * LOT_H + LOT_H / 2 }
}

export default function LandPlan({ className, fit, wide = false }) {
  const { x0: X0, cols: COLS, tiers } = LAYOUTS[wide ? 'wide' : 'hero']
  const blocks = BLOCKS[wide ? 'wide' : 'hero']
  const roadTop = Math.min(...tiers.map((t) => t.y)) - ROAD
  return (
    <svg className={className} viewBox="0 0 1400 700" preserveAspectRatio={fit} aria-hidden="true">
      <path className="lp-creek" d="M560 760c90-40 160 10 240-20s120-70 210-50 140 50 230 10 150-60 220-40" />
      <g transform="rotate(-14 980 350)">
        {/* Future development strip and the boulevard above the release */}
        {!wide && <rect className="lp-open" x={X0 - 40} y="-120" width="1120" height="120" rx="20" />}
        {!wide && <rect className="lp-road" x={X0 - 40} y="-4" width="1120" height="30" rx="15" />}

        {/* Street network: the gaps between blocks read as roads */}
        <rect className="lp-road" x={X0 - ROAD} y={roadTop} width={COLS * PITCH + ROAD} height={774 - roadTop} rx="28" />

        {blocks.map((b) => {
          const h = b.rows * LOT_H
          let lines = `M${b.x + LOT_W} ${b.y}v${h}`
          for (let r = 1; r < b.rows; r++) lines += `M${b.x} ${b.y + r * LOT_H}h${LOT_W * 2}`
          return (
            <g key={`${b.i}-${b.t}`}>
              <rect className="lp-block" x={b.x} y={b.y} width={LOT_W * 2} height={h} rx="4" />
              {Array.from({ length: b.rows * 2 }, (_, n) => {
                const r = n >> 1
                const c = n & 1
                return isAvailable(b.i, b.t, r, c) ? (
                  <rect key={n} className="lp-lot" x={b.x + c * LOT_W} y={b.y + r * LOT_H} width={LOT_W} height={LOT_H} />
                ) : null
              })}
              <path className="lp-lines" d={lines} />
            </g>
          )
        })}

        {/* Park with a playing field and pool where the two blocks were left out */}
        <rect className="lp-open" x={X0 + 4 * PITCH} y="598" width={PITCH + LOT_W * 2} height="170" rx="60" />
        <rect className="lp-field" x={X0 + 4 * PITCH + 34} y="624" width="70" height="104" rx="6" />
        <path className="lp-lines" d={`M${X0 + 4 * PITCH + 34} 676h70`} />
        <rect className="lp-water" x={X0 + 4 * PITCH + 120} y="660" width="44" height="22" rx="8" />

        {PINGED.map((p) => {
          const { cx, cy } = lotCentre(blocks, p)
          return <circle key={p.join()} className="b-ping" cx={cx} cy={cy} r="5" />
        })}
      </g>
      <ellipse className="lp-water" cx="1340" cy="640" rx="46" ry="20" />
    </svg>
  )
}
