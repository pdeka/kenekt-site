import Link from 'next/link'
import Footer from '@/components/Footer'
import { LandingHeader, LandingMap } from '../adviser-webinar/LandingChrome'
import '../adviser-webinar/landing.css'

// Where the webinar form sends people once they've registered. Only reachable from that form, so it's
// kept away from search engines (here and in the X-Robots-Tag header in netlify.toml) and the sitemap.
/** @type {import('next').Metadata} */
export const metadata = {
  title: 'Thank you for registering | Kenekt',
  description: 'How to prepare for the Kenekt Discovery webinar.',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

const ICON_COLORS = 'primary:#4be1ec,secondary:#cb5eee'

const tips = [
  {
    title: 'Watch from your laptop or desktop',
    body: 'For the best experience with our property investment data and market insights, we recommend using a desktop or laptop. You’ll be able to take notes on key information.',
  },
  {
    title: 'Block out 45 minutes for this webinar',
    body: 'We’ll cover multiple topics, with the session running for up to 45 minutes, including a live Q&A.',
  },
]

const reportPoints = [
  '25 years of new home build prices and how often they rose',
  'What waiting has cost buyers of a new property',
  'Interest rates versus purchase price: which matters more',
  'Investor scenarios, tax and the questions to ask before you buy',
]

export default function AdviserWebinarThankYouPage() {
  return (
    <main className="concept lp">
      <LandingMap id="thanks-road" />

      <div className="lp-top">
        <LandingHeader />

        <section className="lp-hero ty-hero">
          <div className="shell">
            <p className="lp-badge ty-badge">You’re registered</p>
            <h1>Thank you for registering!</h1>

            {/* The one thing to do before the webinar, so it leads the page */}
            <div className="ty-brochure">
              <h2>Review the brochure before the event</h2>
              <p>
                Please review our new agent brochure prior to the webinar. The brochure provides an overview of Kenekt, the platform, and
                our core processes, helping you come prepared and get more value from the session.
              </p>
              <a className="pill pill-dark" href="https://adviser-brochure.kenekt.app/" target="_blank" rel="noopener">
                Review brochure
                <lord-icon src="https://cdn.lordicon.com/gkfzfthb.json" trigger="hover" state="hover-pinch" colors={ICON_COLORS} stroke="bold" style={{ width: 24, height: 24 }}></lord-icon>
              </a>
            </div>
          </div>
        </section>
      </div>

      <section className="ty-prepare shell" aria-labelledby="prepare-heading">
        <h2 id="prepare-heading">Here are a few tips to help you prepare for the Kenekt Discovery webinar</h2>
        <ol className="ty-tips">
          {tips.map((tip) => (
            <li key={tip.title}>
              <h3>{tip.title}</h3>
              <p>{tip.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="lp-close ty-report shell" aria-labelledby="report-heading">
        <p className="ty-kicker">Free report</p>
        <h2 id="report-heading">Is waiting costing you?</h2>
        <p className="ty-report-sub">Learn what 25 years of Australian history can teach today’s new-home buyers</p>
        <div className="ty-report-list">
          <h3>What you’ll discover:</h3>
          <ul>
            {reportPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
        <a className="pill pill-blue" href="https://insights.kenekt.app/cost-of-waiting-pdf" target="_blank" rel="noopener">
          Download the report
          <lord-icon src="https://cdn.lordicon.com/zlriqolf.json" trigger="hover" state="hover-pinch" colors={ICON_COLORS} stroke="bold" style={{ width: 24, height: 24 }}></lord-icon>
        </a>
        <p className="ty-trust">100% secure · Privacy guaranteed · General information only, not financial advice</p>
      </section>

      <section className="ty-tool shell" aria-labelledby="tool-heading">
        <h2 id="tool-heading">The best sourcing tool for new property</h2>
        <p>
          Kenekt is Australia’s leading property sourcing platform for agents and advisors. Access verified house and land packages,
          filter by location or price, and instantly create buyer-ready shortlists. Generate branded marketing materials and manage
          deals with ease — all in one place. With one referral agreement, secure commissions across a wide network of trusted
          builders and land suppliers. Save time, scale faster, and simplify sourcing with Kenekt.
        </p>
        <Link className="pill pill-dark" href="/">
          Learn more · free for agents &amp; agencies
          <lord-icon src="https://cdn.lordicon.com/cyvvyiob.json" trigger="hover" state="hover-pinch" colors={ICON_COLORS} stroke="bold" style={{ width: 24, height: 24 }}></lord-icon>
        </Link>
      </section>

      <Footer />
    </main>
  )
}
