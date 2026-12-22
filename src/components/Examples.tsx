import Poster from './Poster'
import Section, { SectionHead } from './Section'
import { RECENT_RACES } from '../data/sampleRaces'
import { describePosterRace } from '../domain/poster'
import './Examples.css'

export default function Examples() {
  return (
    <Section id="examples" labelledBy="examples-title" className="landing-section examples">
      <SectionHead
        id="examples-title"
        title="Examples"
        note="Invented Sample Races · illustrative Posters"
      />
      <div className="examples__grid">
        {RECENT_RACES.map((race) => (
          <article className="example" id={`example-${race.id}`} key={race.id}>
            <div className="wall example__wall">
              <div className="wall__shadow" aria-hidden="true" />
              <div className="frame example__frame">
                <Poster race={race} label={describePosterRace(race)} />
              </div>
            </div>
            <h3 className="example__title">{race.raceName}</h3>
            <p className="example__meta">{race.summary} · Invented Sample Race</p>
          </article>
        ))}
      </div>
    </Section>
  )
}
