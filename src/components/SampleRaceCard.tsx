import RouteLoop from './RouteLoop'
import type { SampleRace } from '../data/sampleRaces'
import './SampleRaceCard.css'

interface SampleRaceCardProps {
  race: SampleRace
  href?: string
}

export default function SampleRaceCard({ race, href }: SampleRaceCardProps) {
  return (
    <article className="sample-card">
      <div className="sample-card__poster" aria-hidden="true">
        <span className="sample-card__bar" />
        <RouteLoop route={race.route} className="route-loop--mini" />
        <span className="sample-card__rule" />
      </div>
      <div className="sample-card__copy">
        <h3 className="sample-card__title">
          {href ? (
            <a className="sample-card__link" href={href}>
              {race.raceName}
            </a>
          ) : (
            race.raceName
          )}
        </h3>
        <p className="sample-card__meta">
          {race.summary} <span className="sample-card__tag">Sample</span>
        </p>
      </div>
    </article>
  )
}
