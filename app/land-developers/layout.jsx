import { SHARE_IMAGE } from '../site'
import '../builders/builders.css'
import './land.css'

// Land developers search/share text, reused for og: and twitter:
const title = 'Kenekt for land developers | Sell lots through wholesale builders'
const description =
  'Sell land off-market through 70+ wholesale builders with ready-to-build capacity and 600+ qualified buyer’s agents. From boutique releases to 100+ lot estates.'

// The shared preview image, described for this page
const image = { ...SHARE_IMAGE, alt: 'Kenekt: wholesale lot sales for land developers' }

/** @type {import('next').Metadata} */
export const metadata = {
  title,
  description,
  alternates: { canonical: '/land-developers' },
  // Child segments replace (not merge) openGraph/twitter, so these are restated in full
  openGraph: {
    type: 'website',
    siteName: 'Kenekt',
    locale: 'en_AU',
    url: '/land-developers',
    title,
    description,
    images: [image],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [image],
  },
}

export default function LandDevelopersLayout({ children }) {
  return children
}
