import Section, { SectionHead } from './Section'
import './Offer.css'

export default function Offer() {
  return (
    <Section id="offer" labelledBy="offer-title" className="landing-section offer-section">
      <SectionHead id="offer-title" title="Offer" note="Illustrative · no checkout" />
      <div className="offer-section__body">
        <div className="offer-section__lead">
          <p className="offer-section__price">From $55</p>
          <p className="offer-section__copy">
            Unframed Posters, one Race per Poster, in the single Paceprint composition.
          </p>
        </div>
        <dl className="offer-section__facts">
          <div className="offer-section__fact">
            <dt>Sizes</dt>
            <dd>18×24 in, 24×36 in, A2</dd>
          </div>
          <div className="offer-section__fact">
            <dt>Frame</dt>
            <dd>Frame not included</dd>
          </div>
          <div className="offer-section__fact">
            <dt>Shipping</dt>
            <dd>Ships worldwide</dd>
          </div>
          <div className="offer-section__fact">
            <dt>Checkout</dt>
            <dd>No checkout — no posters are currently for sale.</dd>
          </div>
        </dl>
      </div>
    </Section>
  )
}
