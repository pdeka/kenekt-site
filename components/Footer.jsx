import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="site-footer shell">
      <div className="site-footer-brand">
        <div className="site-footer-top">
        <img className="site-footer-mark" src="/assets/logo/kenekt-mark.svg" alt="Kenekt" width={36} height={36} />
        <div className="site-footer-social">
          <a href="https://www.facebook.com/KenektApp/" target="_blank" rel="noopener" aria-label="Facebook">
          <lord-icon
              src="https://cdn.lordicon.com/jxcoxfau.json"
              trigger="hover"
              state="hover-pinch"
              colors="primary:#4be1ec,secondary:#cb5eee"
              stroke="bold"
              style={{ width: 42, height: 42 }}
          ></lord-icon>
          </a>
          <a href="https://www.instagram.com/kenekt.app/" target="_blank" rel="noopener" aria-label="Instagram">
          <lord-icon
              src="https://cdn.lordicon.com/lljlideu.json"
              trigger="hover"
              state="hover-pinch"
              colors="primary:#4be1ec,secondary:#cb5eee"
              stroke="bold"
              style={{ width: 42, height: 42 }}
          ></lord-icon>
          </a>
          <a href="https://www.linkedin.com/company/kenektgroup/" target="_blank" rel="noopener" aria-label="LinkedIn">
          <lord-icon
              src="https://cdn.lordicon.com/rqdhcgcm.json"
              trigger="hover"
              state="hover-pinch"
              colors="primary:#4be1ec,secondary:#cb5eee"
              stroke="bold"
              style={{ width: 42, height: 42 }}
          ></lord-icon>
          </a>
          <a href="https://www.youtube.com/@kenekt" target="_blank" rel="noopener" aria-label="YouTube">
          <lord-icon
              src="https://cdn.lordicon.com/rpswgzgb.json"
              trigger="hover"
              state="hover-pinch"
              colors="primary:#4be1ec,secondary:#cb5eee"
              stroke="bold"
              style={{ width: 42, height: 42 }}
          ></lord-icon>
          </a>
        </div>
        </div>
        <div className="site-footer-contact">
          <a className="pill pill-dark site-footer-phone" href="tel:1300536358">1 300 KENEKT
          <lord-icon
            src="https://cdn.lordicon.com/mkpuxlnz.json"
            trigger="hover"
            state="hover-pinch"
            colors="primary:#4be1ec,secondary:#cb5eee"
            stroke="bold"
            style={{ width: 24, height: 24 }}
          ></lord-icon>
          </a>
          <a className="pill pill-dark site-footer-email" href="mailto:info@kenekt.com.au">EMAIL US
          <lord-icon
            src="https://cdn.lordicon.com/icuxkywm.json"
            trigger="hover"
            state="hover-pinch"
            colors="primary:#4be1ec,secondary:#cb5eee"
            stroke="bold"
            style={{ width: 24, height: 24 }}
          ></lord-icon>
          </a>
        </div>
      </div>

      <nav className="site-footer-col" aria-label="Product">
        <span>Product</span>
        <a href="https://portal.kenekt.com.au" target="_blank" rel="noopener">Portal</a>
        <a href="https://app.kenekt.com.au" target="_blank" rel="noopener">Stock Management</a>
        <Link href="/land-developers">Land Developers</Link>
      </nav>

      <nav className="site-footer-col" aria-label="Resources">
        <span>Resources</span>
        <a href="https://help.kenekt.app/" target="_blank" rel="noopener">Help</a>
        <a href="https://help.kenekt.app/house-land-guide/01-build-types" target="_blank" rel="noopener">House &amp; Land Guides</a>
        <a href="https://adviser-brochure.kenekt.app/" target="_blank" rel="noopener">Adviser Brochure</a>
        <a href="https://builder-brochure.kenekt.app/" target="_blank" rel="noopener">Builder/Supplier Brochure</a>
        <a href="https://help.kenekt.app/api-reference/stock/list-agency-packages" target="_blank" rel="noopener">Data Integration API</a>
        <a href="https://help.kenekt.app/api-reference/team-members/list-members" target="_blank" rel="noopener">Data Mgmt API</a>
        <Link href="/insights">Insights</Link>
      </nav>

      <nav className="site-footer-col" aria-label="Legal">
        <span>Legal</span>
        <a href="https://portal.kenekt.com.au/docs/kenekt_referral_agreement_03_2025.pdf" target="_blank" rel="noopener">Marketing Terms</a>
        <a href="https://portal.kenekt.com.au/policies/privacy" target="_blank" rel="noopener">Privacy</a>
        <a href="https://portal.kenekt.com.au/policies/terms" target="_blank" rel="noopener">Terms of Use</a>
      </nav>
    </footer>
  )
}
