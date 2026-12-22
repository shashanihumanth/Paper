import Section, { SectionHead } from './Section'
import WaitlistForm from './WaitlistForm'
import './Closing.css'

export default function Closing() {
  return (
    <Section id="closing" labelledBy="closing-title" className="landing-section closing">
      <SectionHead
        id="closing-title"
        title="Join the waitlist"
        note="Demo only · concept project"
      />
      <div className="closing__body">
        <div className="closing__copy">
          <p className="closing__statement">
            Keep the day <em>in view.</em>
          </p>
          <p className="closing__lede">
            Join the waitlist to see how signup will work. This demo checks the address in
            your browser and keeps nothing.
          </p>
        </div>
        <WaitlistForm
          id="closing-waitlist"
          label="Email address"
          buttonLabel="Join the waitlist"
        />
      </div>
    </Section>
  )
}
