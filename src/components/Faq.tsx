import Section, { SectionHead } from './Section'
import './Faq.css'

const FAQ_ITEMS = [
  {
    question: 'What happens to my GPX file?',
    answer:
      'It stays in your browser. The file is read on your device to draw the Route and derive Race Stats, and it is never uploaded, saved, or sent anywhere.',
    open: true,
  },
  {
    question: 'What counts as a Race?',
    answer:
      'One completed, organized running race, with its Route and Race Stats. Training runs and other activities do not count, and one Race makes one Poster.',
  },
  {
    question: 'What input can I use?',
    answer:
      'The demo starts with an invented Sample Race and accepts a GPX file with track or route points. GPX is the only external input; there are no accounts or service connections.',
  },
  {
    question: 'What sizes and shipping are offered?',
    answer:
      'The illustrative offer is unframed Posters in 18×24 in, 24×36 in, and A2, from $55, with the frame not included, and it ships worldwide.',
  },
  {
    question: 'Can I order a Poster?',
    answer:
      'No. Paceprint is a concept project; no posters are currently for sale and there is no checkout. The waitlist is a browser-local demo that sends and stores nothing.',
  },
]

export default function Faq() {
  return (
    <Section id="faq" labelledBy="faq-title" className="landing-section faq">
      <SectionHead id="faq-title" title="FAQ" note="Concept project · browser-local demo" />
      <div className="faq__list">
        {FAQ_ITEMS.map((item) => (
          <details className="faq__item" key={item.question} open={item.open}>
            <summary className="faq__summary">
              <span className="faq__question">{item.question}</span>
              <span className="faq__marker" aria-hidden="true" />
            </summary>
            <p className="faq__answer">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}
