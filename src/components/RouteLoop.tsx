import type { PosterRoute } from '../domain/poster'
import './RouteLoop.css'

interface ViewBox {
  x: number
  y: number
  width: number
  height: number
}

function parseViewBox(viewBox: string): ViewBox | null {
  const parts = viewBox
    .trim()
    .split(/[\s,]+/)
    .map(Number)
  if (parts.length !== 4 || parts.some((value) => !Number.isFinite(value))) return null
  const [x, y, width, height] = parts
  if (width <= 0 || height <= 0) return null
  return { x, y, width, height }
}

function gridPath({ x, y, width, height }: ViewBox): string {
  const horizontal = [0.2, 0.5, 0.8].map(
    (ratio) => `M${x} ${y + height * ratio} H${x + width}`,
  )
  const vertical = [0.25, 0.5, 0.75].map(
    (ratio) => `M${x + width * ratio} ${y} V${y + height}`,
  )
  return [...horizontal, ...vertical].join(' ')
}

interface RouteLoopProps {
  route: PosterRoute
  showGrid?: boolean
  className?: string
}

export default function RouteLoop({ route, showGrid = false, className }: RouteLoopProps) {
  const box = parseViewBox(route.viewBox)
  const classes = ['route-loop', className].filter(Boolean).join(' ')
  const markerRadius = route.start?.radius ?? 11
  const markerDot = route.start?.dot ?? 3.5

  return (
    <svg
      className={classes}
      viewBox={route.viewBox}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      {showGrid && box ? (
        <path className="route-loop__grid" d={gridPath(box)} vectorEffect="non-scaling-stroke" />
      ) : null}
      <path
        className="route-loop__path"
        d={route.path}
        fill="none"
        vectorEffect="non-scaling-stroke"
      />
      {route.start ? (
        <g className="route-loop__start">
          <circle
            className="route-loop__start-ring"
            cx={route.start.x}
            cy={route.start.y}
            r={markerRadius}
          />
          <circle
            className="route-loop__start-dot"
            cx={route.start.x}
            cy={route.start.y}
            r={markerDot}
          />
        </g>
      ) : null}
    </svg>
  )
}
