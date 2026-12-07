import { useId, type ReactNode } from 'react'
import logo from '@/assets/viora-logo.webp'
import { cn } from '@/lib/cn'

/** Outline of the flacon, and of the space inside it above the thick glass base. */
const BODY =
  'M104 160 H196 C238 163 266 186 266 228 V396 C266 428 246 446 214 446 H86 C54 446 34 428 34 396 V228 C34 186 62 163 104 160 Z'
const INSIDE =
  'M108 174 H192 C228 177 251 196 251 232 V388 C251 406 238 414 216 414 H84 C62 414 49 406 49 388 V232 C49 196 72 177 108 174 Z'

/** Polished gold: bright and dark bands across the width, as a cylinder reflects a room. */
const METAL: [number, string][] = [
  [0, '#5a4415'],
  [0.08, '#b8944a'],
  [0.2, '#fff3cf'],
  [0.3, '#d7b870'],
  [0.52, '#9c7c37'],
  [0.68, '#e7d19f'],
  [0.78, '#fffaea'],
  [0.9, '#a8863f'],
  [1, '#4d3a11'],
]

/** One part of the bottle on its own layer, so each can be moved by itself. */
function Part({ name, children }: { name: string; children: ReactNode }) {
  return (
    <svg
      data-part={name}
      viewBox="0 0 300 460"
      aria-hidden="true"
      className="absolute inset-0 size-full overflow-visible"
    >
      {children}
    </svg>
  )
}

function Gradient({
  id,
  stops,
  vertical = false,
}: {
  id: string
  stops: [number, string, number?][]
  vertical?: boolean
}) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2={vertical ? 0 : 1} y2={vertical ? 1 : 0}>
      {stops.map(([offset, color, opacity = 1]) => (
        <stop key={offset} offset={offset} stopColor={color} stopOpacity={opacity} />
      ))}
    </linearGradient>
  )
}

/** The house bottle, drawn in SVG: glass, golden liquid, dip tube, label, collar, spray and cap. */
export function VioraBottle({ className }: { className?: string }) {
  const prefix = useId()
  const id = (name: string) => `${prefix}${name}`
  const url = (name: string) => `url(#${id(name)})`

  return (
    <div
      role="img"
      aria-label="A bottle of Viora perfume"
      className={cn('relative aspect-[300/460]', className)}
    >
      <Part name="glass">
        <defs>
          <Gradient
            id={id('glass')}
            stops={[
              [0, '#ffffff', 0.34],
              [0.14, '#dbe4ff', 0.12],
              [0.5, '#ffffff', 0.05],
              [0.86, '#dbe4ff', 0.12],
              [1, '#ffffff', 0.3],
            ]}
          />
        </defs>
        <path d={BODY} fill={url('glass')} />
        <path d="M124 130 H176 V162 H124 Z" fill={url('glass')} />
      </Part>

      <Part name="liquid">
        <defs>
          <Gradient
            id={id('liquid')}
            stops={[
              [0, '#8a5a0c'],
              [0.16, '#d59b27'],
              [0.45, '#f4c95c'],
              [0.62, '#ffe39a'],
              [0.86, '#d0921f'],
              [1, '#7d500a'],
            ]}
          />
          <Gradient
            id={id('depth')}
            vertical
            stops={[
              [0, '#fff1c2', 0.25],
              [0.45, '#fff1c2', 0],
              [1, '#4a2c00', 0.42],
            ]}
          />
          <clipPath id={id('fill')}>
            <rect x="0" y="206" width="300" height="254" />
          </clipPath>
        </defs>
        <g clipPath={url('fill')}>
          <path d={INSIDE} fill={url('liquid')} opacity="0.93" />
          <path d={INSIDE} fill={url('depth')} />
        </g>
        {/* The surface, seen very slightly from above. */}
        <ellipse cx="150" cy="206" rx="97" ry="7" fill="#ffe9ac" opacity="0.7" />
        <ellipse cx="150" cy="208" rx="95" ry="5" fill="#d9a233" opacity="0.65" />
      </Part>

      <Part name="tube">
        <path
          d="M150 134 V352 C150 380 153 394 164 410"
          fill="none"
          stroke="#fff6da"
          strokeOpacity="0.55"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M152 134 V352 C152 380 155 394 166 409"
          fill="none"
          stroke="#8a6114"
          strokeOpacity="0.45"
          strokeWidth="1.2"
        />
      </Part>

      <Part name="reflections">
        <defs>
          <Gradient
            id={id('shine')}
            vertical
            stops={[
              [0, '#ffffff', 0.85],
              [0.5, '#ffffff', 0.28],
              [1, '#ffffff', 0.6],
            ]}
          />
          <Gradient
            id={id('base')}
            vertical
            stops={[
              [0, '#ffe7a8', 0.5],
              [0.45, '#ffffff', 0.08],
              [1, '#ffffff', 0.42],
            ]}
          />
        </defs>
        {/* The thick glass foot catches the light of the liquid above it. */}
        <path
          d="M50 404 C64 416 80 416 100 416 H200 C224 416 238 414 252 402 C248 428 234 439 212 439 H88 C66 439 52 428 50 404 Z"
          fill={url('base')}
        />
        <path
          d="M52 232 C52 210 62 194 78 187 V392 C78 400 62 402 56 392 C53 386 52 380 52 372 Z"
          fill={url('shine')}
          opacity="0.42"
        />
        <path d="M86 188 V396" stroke={url('shine')} strokeWidth="2.5" strokeLinecap="round" />
        <path
          d="M238 210 V380"
          stroke={url('shine')}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d="M110 167 C80 169 54 184 46 214"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d={BODY} fill="none" stroke="#fdf3d8" strokeOpacity="0.75" strokeWidth="2" />
        <path d={INSIDE} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1" />
        <path d="M125 133 V160 M175 133 V160" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
      </Part>

      <Part name="label">
        <rect x="85" y="262" width="130" height="94" rx="6" fill="#04091e" />
        <rect
          x="90"
          y="267"
          width="120"
          height="84"
          rx="3"
          fill="none"
          stroke="#d7b870"
          strokeWidth="1.2"
        />
        <image
          href={logo}
          x="101"
          y="279"
          width="98"
          height="56"
          preserveAspectRatio="xMidYMid meet"
        />
      </Part>

      <Part name="collar">
        <defs>
          <Gradient id={id('collar')} stops={METAL} />
        </defs>
        <rect x="116" y="124" width="68" height="30" rx="3" fill={url('collar')} />
        <path
          d="M116 130 H184 M116 148 H184"
          stroke="#4d3a11"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        <path
          d="M116 132 H184 M116 150 H184"
          stroke="#fff6da"
          strokeOpacity="0.6"
          strokeWidth="1"
        />
      </Part>

      <Part name="spray">
        <defs>
          <Gradient id={id('spray')} stops={METAL} />
        </defs>
        <rect x="143" y="108" width="14" height="18" fill={url('spray')} />
        <rect x="128" y="86" width="44" height="30" rx="7" fill={url('spray')} />
        <rect x="128" y="86" width="44" height="6" rx="3" fill="#fff3cf" opacity="0.75" />
        {/* The nozzle faces the way the mist travels. */}
        <circle cx="165" cy="101" r="3.4" fill="#2b2007" />
      </Part>

      <Part name="cap">
        <defs>
          <Gradient id={id('cap')} stops={METAL} />
          <Gradient
            id={id('capShade')}
            vertical
            stops={[
              [0, '#ffffff', 0.28],
              [0.4, '#ffffff', 0],
              [1, '#2b1c00', 0.35],
            ]}
          />
        </defs>
        <path
          d="M104 44 C104 36 110 32 118 32 H182 C190 32 196 36 196 44 V124 H104 Z"
          fill={url('cap')}
        />
        <path
          d="M104 44 C104 36 110 32 118 32 H182 C190 32 196 36 196 44 V124 H104 Z"
          fill={url('capShade')}
        />
        <ellipse cx="150" cy="38" rx="40" ry="4.5" fill="#fff6da" opacity="0.7" />
        <path
          d="M122 40 V122 M178 40 V122"
          stroke="#fffaea"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path d="M104 116 H196" stroke="#4d3a11" strokeOpacity="0.6" strokeWidth="2" />
      </Part>
    </div>
  )
}
