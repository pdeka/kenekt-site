import type { MetadataRoute } from 'next'
import { SITE_URL } from './site'

// Static export: generate sitemap.xml at build time
export const dynamic = 'force-static'

// Fixed dates so lastmod only moves when a page really changes, not on every build.
// Bump a page's date when you change its content.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, lastModified: '2026-11-16', changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/builders`, lastModified: '2026-11-16', changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/land-developers`, lastModified: '2026-11-30', changeFrequency: 'weekly', priority: 0.8 },
  ]
}
