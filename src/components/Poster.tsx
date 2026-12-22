import RouteLoop from './RouteLoop'
import type { PosterRace } from '../domain/poster'
import './Poster.css'

interface PosterProps {
  race: PosterRace
  className?: string
  label?: string
}

export default function Poster({ race, className, label }: PosterProps) {
  const stats = [
    { label: 'Time', value: race.finishTime },
    { label: 'Pace', value: race.pace },
    { label: 'Elevation', value: race.elevationGain },
    { label: 'Place', value: race.overallPlacement },
    { label: 'Age group', value: race.ageGroupPlacement },
  ].filter((stat): stat is { label: string; value: string } => Boolean(stat.value))

  const classes = ['poster', className].filter(Boolean).join(' ')

  return (
    <figure className={classes} aria-label={label}>
      <div className="poster__top">
        <div className="poster__race">
          <strong className="poster__race-name">{race.raceName || 'Race name'}</strong>
          {race.location ? <span className="poster__location">{race.location}</span> : null}
        </div>
        <div className="poster__meta">
          {race.date ? <span>{race.date}</span> : null}
          {race.distance ? <span>{race.distance}</span> : null}
        </div>
      </div>

      <div className="poster__route">
        <RouteLoop route={race.route} showGrid />
      </div>

      <div className="poster__name">
        <strong className="poster__runner">{race.runnerName || 'Runner name'}</strong>
        <span className="poster__summary">
          {race.distance ? <span>{race.distance}</span> : null}
          {race.finishTime ? <span>{race.finishTime}</span> : null}
        </span>
      </div>

      {stats.length > 0 ? (
        <dl className="poster__stats">
          {stats.map((stat) => (
            <div className="poster__stat" key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </figure>
  )
}
