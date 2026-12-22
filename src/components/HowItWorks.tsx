import Section, { SectionHead } from './Section'
import './HowItWorks.css'

const STEPS = [
  {
    number: '01',
    title: 'Load your Route',
    body: 'Choose a GPX file from your device. It is read in the browser to draw the Route and is never uploaded or saved.',
  },
  {
    number: '02',
    title: 'Set the Race details',
    body: 'Edit the runner name, race name, date, location, and Race Stats. Route-derived figures arrive with the file when present.',
  },
  {
    number: '03',
    title: 'Preview the Poster',
    body: 'The single Poster composition updates live in miles or kilometres. No account, no download — just the preview.',
  },
]

export default function HowItWorks() {
  return (
    <Section id="how-it-works" labelledBy="how-it-works-title" className="landing-section how-it-works">
      <SectionHead
        id="how-it-works-title"
        title="How it works"
        note="One Race, one Poster · browser-local"
      />
      <ol className="how-it-works__steps">
        {STEPS.map((step) => (
          <li className="how-it-works__step" key={step.number}>
            <span className="how-it-works__number" aria-hidden="true">
              {step.number}
            </span>
            <h3 className="how-it-works__title">{step.title}</h3>
            <p className="how-it-works__body">{step.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}
