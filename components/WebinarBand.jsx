// Supplier webinar callout, shown under the hero on the builders page; remove after 9 Dec
export default function WebinarBand() {
  return (
    <section className="webinar-band shell" aria-labelledby="webinar-title">
      <div className="webinar-copy">
        <span className="webinar-kicker">Supplier webinar · Wednesday 9 December</span>
        <strong className="webinar-audience">For wholesale house &amp; land builders only</strong>
        <h2 id="webinar-title">
          Wholesale growth, <em>minus the overhead.</em>
        </h2>
        <p>
          New home sales fell 17.5% in the September quarter, and every state recorded a decline. Investors
          haven’t disappeared. They’re buying through advisers. Join our free webinar to see how builders are
          widening distribution without adding sales headcount.
        </p>
        <small>Not a builder? Know one who sells wholesale house and land? Send this their way.</small>
      </div>
      <div className="webinar-actions">
        <ul>
          <li>Your branded portal</li>
          <li>Stock admin handled</li>
          <li>Enquiry to EOI support</li>
        </ul>
        <a className="pill pill-light" href="https://insights.kenekt.app/supplier-webinar-link">
          Join the webinar
        </a>
      </div>
    </section>
  )
}
