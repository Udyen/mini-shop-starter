/** How far the drift animation in src/index.css moves, so the loop has no visible jump. */
const drift = 200

/** Seconds each diagonal line takes to move that far. Every line is 20% slower than the one above it. */
const speeds = [20, 25, 31.25, 39]

/** The pattern repeats after one line of each speed. */
const tile = drift * speeds.length

/** Space between bags, across and down. Three bags fit in one drift. */
const step = drift / 3

/** The bags of one line, on a straight 45 degree diagonal that wraps around the tile. */
function spots(line: number) {
  return Array.from({ length: 3 * speeds.length }, (_, index) => {
    const x = step * (index + 0.5)
    return { x, y: (line * drift - x + tile) % tile }
  })
}

/** One backpack, drawn around its own centre and pointing along the line. */
function Backpack({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(45) scale(0.18) translate(-213 -194)`}>
      <path d="M170 99V88a13 13 0 0 1 13-13h60a13 13 0 0 1 13 13v11" fill="none" stroke="currentColor" strokeWidth="10" />
      <path
        fillRule="evenodd"
        d="M119 166a71 71 0 0 1 71-71h46a71 71 0 0 1 71 71v121a31 31 0 0 1-31 31v-72a26 26 0 0 0-26-26h-74a26 26 0 0 0-26 26v72a31 31 0 0 1-31-31zM172 154a5 5 0 0 0 0 10h82a5 5 0 0 0 0-10z"
      />
      <path
        fillRule="evenodd"
        d="M159 318v-72a17 17 0 0 1 17-17h74a17 17 0 0 1 17 17v72zM185 253a5 5 0 0 0 0 10h56a5 5 0 0 0 0-10z"
      />
      <path d="M111 212v76q0 8 3 15h-3a22 22 0 0 1-22-22v-47a22 22 0 0 1 22-22zM315 212a22 22 0 0 1 22 22v47a22 22 0 0 1-22 22h-3q3-7 3-15z" />
    </g>
  )
}

/**
 * Small backpacks that drift from the top right to the bottom left behind a section.
 * The parent must be relative. People who ask for less motion see them standing still.
 */
export function BackpackPattern() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {speeds.map((seconds, line) => (
        <svg
          key={seconds}
          className="absolute left-0 animate-drift opacity-20 motion-reduce:animate-none"
          // Extra room on the right and above, so no gap shows while it moves.
          style={{
            top: -drift,
            width: `calc(100% + ${drift}px)`,
            height: `calc(100% + ${drift}px)`,
            animationDuration: `${seconds}s`,
          }}
          fill="currentColor"
        >
          <defs>
            <pattern id={`backpacks-${line}`} width={tile} height={tile} patternUnits="userSpaceOnUse">
              {spots(line).map(({ x, y }) => (
                <Backpack key={x} x={x} y={y} />
              ))}
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#backpacks-${line})`} />
        </svg>
      ))}
    </div>
  )
}
