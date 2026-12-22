import { useRef, type MouseEvent } from 'react'
import Closing from './components/Closing'
import Examples from './components/Examples'
import Faq from './components/Faq'
import HowItWorks from './components/HowItWorks'
import LiveDemo from './components/LiveDemo'
import Offer from './components/Offer'
import Poster from './components/Poster'
import RecentRaces from './components/RecentRaces'
import WaitlistForm, { type WaitlistFormHandle } from './components/WaitlistForm'
import { KESTREL_POINT_HALF } from './data/sampleRaces'
import { describePosterRace } from './domain/poster'
import './App.css'

export default function App() {
  const heroWaitlistRef = useRef<WaitlistFormHandle>(null)

  function focusWaitlist(event: MouseEvent<HTMLAnchorElement>) {
    const waitlist = heroWaitlistRef.current
    if (!waitlist) return
    event.preventDefault()
    waitlist.focus()
  }

  return (
    <div className="page">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="site-header">
        <a className="wordmark" href="#main">
          Paceprint
        </a>
        <nav className="site-nav" aria-label="Sections">
          <a href="#how-it-works">How it works</a>
          <a href="#examples">Samples</a>
          <a href="#offer">Offer</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="nav-cta" href="#waitlist" onClick={focusWaitlist}>
          Join waitlist
        </a>
      </header>

      <main id="main" className="page__main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero__copy">
            <h1 id="hero-title" className="headline">
              Your race,{' '}
              <br />
              <em>worth framing.</em>
            </h1>
            <p className="lede">
              Turn your GPS route and race stats into a poster that keeps the day in view.
            </p>
            <WaitlistForm ref={heroWaitlistRef} />
            <p className="offer">
              From $55 · 18×24 in, 24×36 in, A2 · Unframed · Ships worldwide
            </p>
          </div>

          <figure className="hero__visual">
            <div className="wall" aria-hidden="true">
              <div className="wall__shadow" />
              <div className="frame">
                <Poster race={KESTREL_POINT_HALF} />
              </div>
            </div>
            <figcaption className="visually-hidden">
              {describePosterRace(KESTREL_POINT_HALF)} · framed on a warm plaster wall
            </figcaption>
          </figure>
        </section>

        <RecentRaces />

        <LiveDemo />

        <HowItWorks />

        <Examples />

        <Offer />

        <Faq />

        <Closing />
      </main>

      <footer className="site-footer">
        <span>Paceprint is a concept project; no posters are currently for sale.</span>
        <span>One race per poster · unframed · invented sample races only</span>
      </footer>
    </div>
  )
}
