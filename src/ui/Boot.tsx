import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useStore } from '../store'

/**
 * The start-up sequence, rebuilt to the Iron Man boot it is quoting.
 *
 * Four beats, in order, cyan on black:
 *   1. an angular status bar — "INITIATING SYSTEM" — over a scrolling boot log,
 *      with a segmented bar filling left to right;
 *   2. concentric reticle rings assembling inward until "J.A.R.V.I.S" resolves
 *      at the centre;
 *   3. the suit schematic — a wireframe figure with component call-outs;
 *   4. the triangular arc reactor lighting from a dim outline to full glow,
 *      which is the hand-off into the live scene behind it.
 *
 * It is one full-frame overlay driven by a small stage clock rather than four
 * components, so the timing is legible in one place. Everything is SVG and CSS
 * — no images to load, nothing that can arrive late and stall the first beat.
 */

/** The stage boundaries, in milliseconds from power-on. `done` is when the
 *  overlay dissolves; App owns the actual hand-off, this is only for pacing. */
const T = { rings: 2600, suit: 5200, reactor: 7200 }

const LOG = [
  'MOUNT F:/BACKUP/GHOST (HIDDEN)',
  'EXTEND SYSTEM MEMORY .......... OK',
  'TELEMETRY / COMP CLIMATION',
  'REMOVE SYSTEM CONFIGURATION',
  'CHECKSUM ...................... OK',
  'RUN SYSTEM TOOL',
]

type Stage = 'bar' | 'rings' | 'suit' | 'reactor'

export function Boot() {
  const phase = useStore((s) => s.phase)
  const reduced = useReducedMotion()
  const [t, setT] = useState(0)

  // A single clock: elapsed milliseconds since the boot phase began. Every
  // stage reads from it, so nothing can drift out of step with anything else.
  //
  // Driven by setInterval over wall-clock time, NOT requestAnimationFrame —
  // rAF is throttled to a crawl (and paused outright) whenever the tab is not
  // the focused one, which froze the sequence on its first beat. An interval
  // reading Date.now advances by real elapsed time whatever the browser does
  // with its frame budget: throttling can cost smoothness, never correctness.
  useEffect(() => {
    if (phase !== 'boot') {
      setT(0)
      return
    }
    const start = Date.now()
    setT(0)
    const id = setInterval(() => setT(Date.now() - start), 50)
    return () => clearInterval(id)
  }, [phase])

  if (phase !== 'boot') return null

  const stage: Stage =
    t >= T.reactor ? 'reactor' : t >= T.suit ? 'suit' : t >= T.rings ? 'rings' : 'bar'

  const logShown = Math.min(LOG.length, Math.floor((t / T.rings) * (LOG.length + 1)))
  const barPct = Math.min(1, t / (T.rings - 300))

  return (
    <AnimatePresence>
      <motion.div
        className="boot"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, filter: 'blur(10px)' }}
        transition={{ duration: 0.8 }}
      >
        {/* ---- beat 1: the status bar, dimming once its work is done ---- */}
        <div className={`boot-bar ${stage !== 'bar' ? 'boot-bar-dim' : ''}`}>
          <div className="boot-bar-frame">
            <span className="boot-bar-title">
              INITIATING SYSTEM 1<span className="boot-dots">…</span>
              <span className="boot-cursor" />
            </span>
            <div className="boot-seg">
              {Array.from({ length: 22 }, (_, i) => (
                <span
                  key={i}
                  className="boot-seg-cell"
                  data-on={i / 22 < barPct ? '1' : '0'}
                />
              ))}
            </div>
          </div>
          <div className="boot-log">
            {LOG.slice(0, logShown).map((l) => (
              <div key={l} className="boot-log-line">
                {l}
              </div>
            ))}
          </div>
        </div>

        {/* ---- beats 2-4: the centre stage ---- */}
        <div className="boot-stage">
          {stage === 'rings' && <Rings reduced={!!reduced} />}
          {stage === 'suit' && <Suit reduced={!!reduced} />}
          {stage === 'reactor' && <Reactor reduced={!!reduced} t={t - T.reactor} />}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ beat 2 */

/** Concentric reticle rings drawing inward, with the name resolving last. */
function Rings({ reduced }: { reduced: boolean }) {
  const ease = 'easeOut'
  const ring = (r: number, delay: number, dash: string, w = 1) => (
    <motion.circle
      cx="0"
      cy="0"
      r={r}
      className="boot-ring"
      strokeDasharray={dash}
      strokeWidth={w}
      initial={reduced ? { opacity: 1 } : { opacity: 0, rotate: -40, scale: 1.15 }}
      animate={{ opacity: 1, rotate: 0, scale: 1 }}
      transition={{ duration: 0.7, delay, ease }}
    />
  )
  return (
    <svg className="boot-rings" viewBox="-160 -160 320 320">
      <g>
        {ring(150, 0.0, '3 6')}
        {ring(128, 0.08, '40 8 12 8', 1.4)}
        {ring(104, 0.16, '2 4')}
        {ring(84, 0.24, '30 6 6 6', 1.6)}
        {ring(60, 0.34, '1 3')}
      </g>
      <motion.text
        x="0"
        y="6"
        className="boot-name"
        initial={reduced ? { opacity: 1 } : { opacity: 0, letterSpacing: '1.4em' }}
        animate={{ opacity: 1, letterSpacing: '0.42em' }}
        transition={{ duration: 0.7, delay: 0.5, ease }}
      >
        J.A.R.V.I.S
      </motion.text>
    </svg>
  )
}

/* ------------------------------------------------------------------ beat 3 */

/*
 * An original powered suit, drawn as a drafting blueprint. Only the right half
 * is listed; it is mirrored for the left, so the two sides cannot drift apart.
 * `major` lines are silhouettes and plate edges, `fine` lines are detail.
 */
const HALF: { major: string[]; fine: string[] } = {
  major: [
    // helmet shell, jaw and collar
    'M0,-196 L11,-193 L19,-184 L21,-168 L18,-155 L10,-145 L0,-142',
    'M13,-154 L15,-140 L30,-133',
    // shoulder: two stacked pauldron plates
    'M28,-134 L50,-134 L66,-124 L72,-107 L62,-101 L44,-110 L28,-134',
    'M62,-101 L71,-92 L68,-80 L52,-86 L44,-110',
    // upper arm, elbow, forearm gauntlet
    'M50,-86 L48,-62 L55,-42 L68,-46 L69,-80',
    'M55,-42 L53,-30 L60,-22 L73,-27 L68,-46',
    'M57,-23 L62,8 L69,27 L83,23 L86,-4 L75,-27',
    // hand
    'M69,27 L68,40 L72,54 L76,55 L77,43 L80,58 L84,57 L83,42 L87,52 L90,49 L85,33 L83,23',
    'M70,32 L63,42 L62,50 L66,51 L70,43',
    // torso side and waist
    'M44,-110 L40,-82 L27,-52 L24,-30 L31,-14 L30,4',
    // hip, thigh, knee, shin, boot
    'M30,4 L40,32 L38,70 L29,100',
    'M5,22 L11,62 L13,98',
    'M13,98 L18,90 L30,96 L31,112 L22,122 L14,114 Z',
    'M31,110 L37,136 L32,174 L30,184',
    'M14,114 L16,146 L19,184',
    'M19,184 L30,184 L36,196 L49,203 L48,209 L17,209 L15,196 Z',
  ],
  fine: [
    // helmet crest, visor and vents
    'M4,-195 L5,-180 L0,-176', 'M3,-171 L17,-173 L16,-167 L4,-165 Z',
    'M18,-160 L9,-154 L0,-153', 'M7,-149 L0,-148', 'M21,-176 L25,-170 L24,-161 L20,-158',
    // collarbone and chest plating
    'M0,-132 L14,-134 L28,-128 L44,-110', 'M13,-108 L28,-128', 'M18,-92 L40,-82',
    'M16,-86 L36,-72 L20,-60 L0,-64', 'M40,-97 L30,-86 L36,-72',
    // abdomen
    'M0,-48 L16,-50 L19,-40 L0,-36', 'M0,-30 L17,-34 L18,-22 L0,-19',
    'M0,-13 L14,-17 L14,-6 L0,-2', 'M27,-52 L21,-40 L24,-30',
    // belt and pelvis
    'M0,6 L20,2 L30,-8', 'M0,14 L14,12 L22,4', 'M0,24 L5,22 L20,2',
    // shoulder and arm detail
    'M50,-126 L61,-117 L65,-106', 'M54,-78 L64,-81', 'M53,-70 L65,-73', 'M52,-62 L64,-65',
    'M63,-12 L80,-17', 'M64,-5 L82,-10', 'M66,2 L83,-3', 'M68,9 L82,5', 'M71,18 L84,14',
    // thigh
    'M12,26 L32,22 L34,34 L13,39', 'M14,46 L35,41', 'M15,53 L35,48', 'M16,60 L34,56',
    'M24,68 L22,88 L18,90', 'M34,44 L31,80 L27,96',
    // knee, shin and boot
    'M18,100 L27,102 L26,111', 'M22,124 L27,142 L25,178', 'M18,128 L29,130',
    'M19,172 L32,174', 'M18,196 L36,196', 'M26,196 L30,209',
    // second skin: inner contours that give the plates thickness
    'M3,-192 L10,-189 L16,-182 L18,-169 L15,-157 L9,-150 L0,-147',
    'M31,-131 L49,-131 L63,-122 L68,-109 L61,-105 L45,-113 L31,-131',
    'M42,-106 L37,-84 L24,-54 L21,-30 L27,-13 L27,2',
    'M33,8 L37,34 L35,68 L27,96', 'M9,25 L14,60 L16,92',
    'M51,-82 L50,-62 L56,-46 L65,-49 L66,-78',
    'M59,-19 L64,8 L70,23 L81,20 L83,-3 L73,-23',
    'M28,114 L33,138 L29,171', 'M17,118 L19,146 L22,170',
    // neck pistons and trapezius
    'M4,-142 L5,-132', 'M9,-144 L11,-133', 'M15,-140 L22,-132 L28,-134',
    // sternum and lower ribs
    'M18,-106 L30,-118 L38,-106', 'M20,-60 L27,-52 L18,-48 L0,-55',
    'M22,-46 L19,-30', 'M21,-18 L18,-4 L0,4',
    // fingers
    'M72,42 L73,51', 'M77,43 L76,55', 'M83,42 L84,53',
    // calf and ankle
    'M27,150 L31,156 L28,166', 'M17,184 L32,184', 'M22,200 L43,203',
  ],
}

/** Pivot joints and fasteners, [x, y, radius] on the right half. */
const JOINTS = [
  [56, -116, 4.5], [61, -36, 5], [76, 31, 3], [22, 111, 5], [24, 188, 3.5],
  [23, -163, 2.5], [33, -122, 2], [16, 3, 2.5],
]

const CALLOUTS = [
  { x: 1, y: -168, from: 22, label: 'VISOR ARRAY' },
  { x: -1, y: -114, from: 66, label: 'SHOULDER ACT.' },
  { x: 1, y: 4, from: 86, label: 'PALM EMITTER' },
  { x: -1, y: 106, from: 31, label: 'KNEE SERVO' },
]

function Suit({ reduced }: { reduced: boolean }) {
  const draw = (delay: number) => ({
    initial: reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { duration: 0.6, delay, ease: 'easeInOut' as const },
  })
  const half = (
    <>
      {HALF.major.map((d, i) => (
        <motion.path key={d} d={d} className="boot-plate" {...draw(i * 0.012)} />
      ))}
      {HALF.fine.map((d, i) => (
        <motion.path key={d} d={d} className="boot-plate boot-plate-fine" {...draw(0.2 + i * 0.004)} />
      ))}
      {JOINTS.map(([x, y, r]) => (
        <g key={`${x},${y}`} className="boot-plate boot-plate-fine">
          <circle cx={x} cy={y} r={r} />
          <circle cx={x} cy={y} r={r / 2.5} />
        </g>
      ))}
    </>
  )

  return (
    <svg className="boot-suit" viewBox="-210 -206 420 425">
      <defs>
        <radialGradient id="boot-core">
          <stop offset="0" className="boot-core-hot" />
          <stop offset="0.4" className="boot-core-mid" />
          <stop offset="1" className="boot-core-edge" />
        </radialGradient>
      </defs>

      <g className="boot-suit-fig">
        {half}
        <g transform="scale(-1 1)">{half}</g>

        {/* the core: a six-sided cell in a lit housing */}
        <motion.g
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <circle cx="0" cy="-92" r="30" fill="url(#boot-core)" />
          <circle className="boot-plate boot-plate-fine" cx="0" cy="-92" r="24" strokeDasharray="7 3" />
          <path className="boot-core-cell" d="M0,-106 L12,-99 L12,-85 L0,-78 L-12,-85 L-12,-99 Z" />
          <path className="boot-plate" d="M0,-113 L18,-102 L18,-82 L0,-71 L-18,-82 L-18,-102 Z" />
        </motion.g>
      </g>

      {CALLOUTS.map((c, i) => (
        <motion.g
          key={c.label}
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.5 + i * 0.08 }}
        >
          <path className="boot-lead" d={`M${c.x * (c.from + 4)},${c.y} H${c.x * 118}`} />
          <circle className="boot-node" cx={c.x * (c.from + 4)} cy={c.y} r="2" />
          <text x={c.x * 162} y={c.y + 3} className="boot-tag">
            {c.label}
          </text>
        </motion.g>
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------------ beat 4 */

/** A point on the circle, with 0 degrees at twelve o'clock. */
const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180
  return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`
}

/** A slice of an annulus between two radii and two angles. */
const sector = (r0: number, r1: number, a0: number, a1: number) =>
  `M${polar(r1, a0)} A${r1},${r1} 0 0 1 ${polar(r1, a1)} ` +
  `L${polar(r0, a1)} A${r0},${r0} 0 0 0 ${polar(r0, a0)} Z`

const COILS = Array.from({ length: 10 }, (_, i) => i * 36)

/**
 * The chest reactor: a bolted housing, ten wound coils with light escaping
 * between them, and a triangular core. It charges coil by coil.
 */
function Reactor({ reduced, t }: { reduced: boolean; t: number }) {
  const glow = reduced ? 1 : Math.min(1, Math.max(0, t / 1400))
  return (
    <svg
      className="boot-reactor"
      viewBox="-120 -120 240 240"
      style={{ ['--glow' as string]: glow }}
    >
      <defs>
        <radialGradient id="boot-r-light">
          <stop offset="0" className="boot-core-hot" />
          <stop offset="0.45" className="boot-core-mid" />
          <stop offset="1" className="boot-core-edge" />
        </radialGradient>
      </defs>

      {/* light spilling from behind the coils */}
      <circle className="boot-r-spill" r="84" />

      {/* housing: two rims, knurling and three clamps */}
      <circle className="boot-r-line" r="114" />
      <circle className="boot-r-line boot-r-fine" r="108" />
      <circle className="boot-r-knurl" r="111" />
      <circle className="boot-r-line" r="101" />
      {[60, 180, 300].map((a) => (
        <g key={a}>
          <path className="boot-r-clamp" d={sector(99, 116, a - 7, a + 7)} />
          <circle className="boot-r-line boot-r-fine" r="2.6" transform={`translate(${polar(108, a)})`} />
        </g>
      ))}

      {/* the coils, each lit in turn */}
      {COILS.map((a, i) => (
        <g key={a} className={i / COILS.length < glow ? 'boot-r-coil boot-r-lit' : 'boot-r-coil'}>
          <path className="boot-r-former" d={sector(68, 96, a - 13, a + 13)} />
          {[-10, -7.5, -5, -2.5, 0, 2.5, 5, 7.5, 10].map((w) => (
            <path key={w} className="boot-r-wire" d={`M${polar(66, a + w)} L${polar(98, a + w)}`} />
          ))}
          <path className="boot-r-line boot-r-fine" d={sector(76, 88, a - 13, a + 13)} />
          <path className="boot-r-gap" d={sector(70, 94, a + 16.5, a + 19.5)} />
        </g>
      ))}

      {/* inner collar */}
      <circle className="boot-r-line" r="62" />
      <circle className="boot-r-teeth" r="57" />
      <circle className="boot-r-line boot-r-fine" r="52" />

      {/* core: point down, held by three struts */}
      <circle r="50" fill="url(#boot-r-light)" opacity={0.15 + glow * 0.75} />
      {[60, 180, 300].map((a) => (
        <path key={a} className="boot-r-strut" d={`M${polar(30, a)} L${polar(52, a)}`} />
      ))}
      <path className="boot-r-tri" d="M-40,-23 L40,-23 L0,46 Z" />
      <path className="boot-r-line boot-r-fine" d="M-31,-18 L31,-18 L0,36 Z" />
      <path className="boot-r-core" d="M-21,-12 L21,-12 L0,24 Z" />
    </svg>
  )
}
