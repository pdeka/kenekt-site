/** Estate masterplan drawn as a sales plan: lots in blocks with tree-lined verges, sold stages in grey, parks along a creek; used behind the land developers hero. */
const FRONTAGE = 13

// A block runs a→b along one long side and d→c along the other, with two rows of lots back to back.
// `bend` bows both long sides so blocks follow curved streets.
const v = (x, y0, y1, w, opts) => ({ a: [x, y0], b: [x, y1], d: [x + w, y0], c: [x + w, y1], ...opts })
const h = (x0, y0, x1, y1, depth, opts) => ({ a: [x0, y0], b: [x1, y1], d: [x0, y0 + depth], c: [x1, y1 + depth], ...opts })

const blocks = [
  // Top blocks start above the viewBox so the plan bleeds off the hero's top edge like a crop of a larger estate
  // West: blocks bowing round the parkway, then rows stepping down to the boulevard
  ...[0, 1, 2, 3].map((i) => v(300 + i * 62, -30, 236 + i * 10, 48, { bend: 14 })),
  ...[0, 1, 2, 3].map((i) => h(300, 292 + i * 62, 545, 270 + i * 62, 46)),

  // Centre: long blocks either side of the cross street, one column given to a park strip
  ...[0, 2, 3, 4, 5].map((j) => v(560 + j * 64, -30, 228, 50)),
  ...[0, 1, 2, 3, 4, 5].map((j) => v(560 + j * 64, 246, 556, 50, { sold: j === 3 || j === 4 })),
  ...[-1, 0, 1, 2, 3].map((r) => h(944, 48 + r * 46, 1030, 48 + r * 46, 34)),
  v(944, 246, 556, 86, { sold: true }),

  // South of the boulevard
  h(560, 594, 760, 606, 44, { bend: -6 }),
  h(774, 607, 960, 618, 44, { sold: true, bend: -6 }),
  h(560, 652, 760, 664, 44),
  h(774, 665, 960, 676, 44, { sold: true }),
]

// East of the creek the streets swing round, so these blocks are laid out square and turned with the group
const eastBlocks = []
for (let r = 0; r < 11; r++) {
  ;[[1150, 1272], [1286, 1420], [1434, 1560]].forEach(([x0, x1], s) => {
    eastBlocks.push(h(x0, -40 + r * 62, x1, -40 + r * 62, 48, { sold: s === 0 && r >= 6 && r <= 8 }))
  })
}

const sub = (p, q) => [p[0] - q[0], p[1] - q[1]]
const quad = (p0, ctl, p1, t) => [0, 1].map((k) => (1 - t) ** 2 * p0[k] + 2 * (1 - t) * t * ctl[k] + t ** 2 * p1[k])
const ctrl = (p0, p1, bend = 0) => {
  const [dx, dy] = sub(p1, p0)
  const len = Math.hypot(dx, dy)
  return [(p0[0] + p1[0]) / 2 - (dy / len) * bend, (p0[1] + p1[1]) / 2 + (dx / len) * bend]
}
const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`

function shape({ a, b, c, d, bend }) {
  const c1 = ctrl(a, b, bend)
  const c2 = ctrl(d, c, bend)
  const side1 = (t) => quad(a, c1, b, t)
  const side2 = (t) => quad(d, c2, c, t)
  const lots = Math.max(2, Math.round(Math.hypot(...sub(b, a)) / FRONTAGE))
  const ts = Array.from({ length: lots + 1 }, (_, i) => i / lots)
  const mid = (t) => {
    const p = side1(t)
    const q = side2(t)
    return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  }
  const outline = `M${pt(a)}Q${pt(c1)} ${pt(b)}L${pt(c)}Q${pt(c2)} ${pt(d)}Z`
  let lines = `M${ts.map((t) => pt(mid(t))).join('L')}`
  ts.slice(1, -1).forEach((t) => (lines += `M${pt(side1(t))}L${pt(side2(t))}`))
  return { outline, lines, side1, side2, lots }
}

/** Centre of lot `i` in the given row (0 or 1) of a block */
function lotCentre(block, row, i) {
  const { side1, side2, lots } = shape(block)
  const t = (i + 0.5) / lots
  const p = side1(t)
  const q = side2(t)
  const f = row ? 0.75 : 0.25
  return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
}

const TREE_GAP = 56
const TREE_OFFSET = 8

/** Street trees along the a→b side of a block, set out in the street and staggered so they don't line up like a fence */
function streetTrees(block, seed) {
  const { side1, side2 } = shape(block)
  const n = Math.max(1, Math.round(Math.hypot(...sub(block.b, block.a)) / TREE_GAP))
  return Array.from({ length: n }, (_, i) => {
    const jitter = ((seed + i * 7) % 5) - 2
    const t = (i + 0.5 + jitter * 0.08) / n
    const p = side1(t)
    const [dx, dy] = sub(p, side2(t))
    const len = Math.hypot(dx, dy)
    // Vary the crowns a little so the street doesn't look stamped
    return { x: p[0] + (dx / len) * TREE_OFFSET, y: p[1] + (dy / len) * TREE_OFFSET, size: 1 + jitter * 0.1 }
  })
}

/** One street tree seen from above: a shadow, a lobed crown and a lit edge, drawn at the origin */
function TreeSymbol({ id }) {
  return (
    <symbol id={id} overflow="visible">
      <circle className="lp-tree-shadow" cx="1.6" cy="1.8" r="5.2" />
      <circle className="lp-tree-crown" cx="-1.6" cy="0.8" r="3.4" />
      <circle className="lp-tree-crown" cx="1.8" cy="0.6" r="3.2" />
      <circle className="lp-tree-crown" cx="0" cy="-1.8" r="3.4" />
      <circle className="lp-tree-light" cx="-1.2" cy="-2.2" r="1.6" />
    </symbol>
  )
}

/** `turn` undoes a rotated parent on the trees, so every shadow falls the same way across the plan */
function Block({ block, seed, tree, turn = 0 }) {
  const { outline, lines } = shape(block)
  return (
    <g className={block.sold ? 'lp-sold' : undefined}>
      <path className="lp-verge" d={outline} />
      <path className="lp-block" d={outline} />
      <path className="lp-lines" d={lines} />
      {streetTrees(block, seed).map(({ x, y, size }, i) => (
        <use key={i} href={`#${tree}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn}) scale(${size})`} />
      ))}
    </g>
  )
}

/** Park marker: a tree icon in a circle, as on the estate plan */
function TreeMarker({ x, y }) {
  return (
    <g className="lp-marker" transform={`translate(${x} ${y})`}>
      <circle r="22" />
      <path d="M-7 10v-8M7 10v-9M0 12V-1" />
      <circle className="lp-marker-tree" cx="-7" cy="-4" r="6" />
      <circle className="lp-marker-tree" cx="7" cy="-5" r="6" />
      <circle className="lp-marker-tree" cx="0" cy="-8" r="7.5" />
    </g>
  )
}

// Pings sit on lots clear of the headline: two in the centre, one east of the creek
const pings = [lotCentre(blocks[12], 0, 10), lotCentre(blocks[21], 1, 2)]
const eastPings = [lotCentre(eastBlocks[4], 0, 5)]

const EAST_TURN = 24

/** `id` must be unique on the page; it prefixes the tree symbol and the east clip */
export default function LandPlan({ id, className, fit }) {
  const tree = `${id}-tree`
  return (
    <svg className={className} viewBox="0 0 1400 700" preserveAspectRatio={fit} aria-hidden="true">
      <defs>
        <TreeSymbol id={tree} />
        <clipPath id={`${id}-east`}>
          <path d="M1162 -40H1400V700H1250L1236 560 1172 470Z" />
        </clipPath>
      </defs>

      {/* Open space: the park strip and the creek corridor */}
      <rect className="lp-park" x="624" y="-30" width="50" height="258" rx="6" />
      <path className="lp-park" d="M1046 -40H1150C1140 200 1170 380 1215 470L1150 520C1110 470 1060 430 1046 380Z" />
      <path className="lp-creek" d="M1074 -40C1090 40 1058 120 1090 240S1120 360 1160 420 1200 520 1230 620" />

      {blocks.map((b, i) => <Block key={i} block={b} seed={i} tree={tree} />)}
      <g clipPath={`url(#${id}-east)`}>
        <g transform={`rotate(${EAST_TURN} 1270 300)`}>
          {eastBlocks.map((b, i) => <Block key={i} block={b} seed={i} tree={tree} turn={-EAST_TURN} />)}
          {eastPings.map(([cx, cy]) => <circle key={cx} className="b-ping" cx={cx} cy={cy} r="5" />)}
        </g>
      </g>

      <TreeMarker x={1096} y={190} />

      {pings.map(([cx, cy]) => <circle key={cx} className="b-ping" cx={cx} cy={cy} r="5" />)}
    </svg>
  )
}
