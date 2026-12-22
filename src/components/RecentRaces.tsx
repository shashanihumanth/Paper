import Section, { SectionHead } from './Section'
import SampleRaceCard from './SampleRaceCard'
import { RECENT_RACES } from '../data/sampleRaces'
import './RecentRaces.css'

export default function RecentRaces() {
  return (
    <Section id="samples" labelledBy="samples-title" className="recent-races">
      <SectionHead
        id="samples-title"
        title="Recent races"
        note="Invented sample races · illustrative posters"
      />
      <ul className="sample-row">
        {RECENT_RACES.map((race) => (
          <li className="sample-row__item" key={race.id}>
            <SampleRaceCard race={race} />
          </li>
        ))}
      </ul>
    </Section>
  )
}
