import {
  MIN_FILL_MS,
  foundPersonId,
  metaLeadEvent,
  pipedrivePerson,
  pipedrivePersonUpdate,
  resolvePipedriveFields,
  validateLead,
} from '../../lib/lead.js'
import { META_PIXEL_ID } from '../../app/site.js'

// POST /.netlify/functions/lead — the landing page form.
// 0. Turns away anything that isn't a real visitor: other sites, oversized bodies, the bot trap,
//    impossibly fast submissions and failed Cloudflare Turnstile checks.
// 1. Creates the person in Pipedrive (name, email, phone, role label, utm_source, utm_campaign), or
//    updates the person already there with that email so repeat sign-ups don't make duplicates.
// 2. Sends the Lead event to Meta's Conversions API, paired with the browser Pixel's event.
//
// Netlify environment variables (Site configuration → Environment variables):
//   PIPEDRIVE_API_TOKEN              Pipedrive → Personal preferences → API
//   PIPEDRIVE_COMPANY_DOMAIN         the "kenekt" in kenekt.pipedrive.com
//   META_CAPI_TOKEN                  Events Manager → the Pixel → Settings → Conversions API → Generate access token
//   TURNSTILE_SECRET_KEY             Cloudflare → Turnstile → the site → Secret key
//   NEXT_PUBLIC_TURNSTILE_SITE_KEY   Cloudflare → Turnstile → the site → Site key (read by the form at build time)
//   META_TEST_EVENT_CODE             optional: from Events Manager → Test events, while testing
//   META_GRAPH_VERSION               optional: defaults to v25.0 (supported until July 2028)

const json = (status, body) => Response.json(body, { status })
const FAILED = 'Something went wrong. Please try again or call 1300 536 358.'
const MAX_BODY = 8 * 1024

// Field ids rarely change, so look them up once per warm function instance
let fieldsPromise

async function pipedriveFields(base, token) {
  fieldsPromise ??= fetch(`${base}/personFields?limit=500`, { headers: { 'x-api-token': token } })
    .then(async (res) => {
      if (!res.ok) throw new Error(`personFields ${res.status}: ${await res.text()}`)
      return resolvePipedriveFields((await res.json()).data || [])
    })
    .catch((error) => {
      fieldsPromise = undefined
      throw error
    })
  return fieldsPromise
}

/** Cloudflare Turnstile: true when the token the form got is genuine and unused. */
async function turnstilePassed(secret, token, ip) {
  if (!token) return false
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret, response: token, ...(ip && { remoteip: ip }) }),
  })
  const result = await res.json().catch(() => ({}))
  if (!result.success) console.warn('lead: Turnstile rejected', result['error-codes'])
  return Boolean(result.success)
}

export default async function handler(req) {
  if (req.method !== 'POST') return json(405, { error: 'Method not allowed' })

  // Browsers always send Origin on a POST; only our own pages (any deploy) may use this function
  const origin = req.headers.get('origin')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== new URL(req.url).host) {
    return json(403, { error: 'Forbidden' })
  }

  const raw = await req.text()
  if (raw.length > MAX_BODY) return json(413, { error: 'Invalid request.' })

  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Invalid request.' })
  }

  // Bots fill the hidden "website" field, or post faster than anyone can type. Pretend it worked.
  if (body.website || !(Number(body.elapsed_ms) >= MIN_FILL_MS)) return json(200, { ok: true })

  const { lead, error } = validateLead(body)
  if (error) return json(400, { error })

  const { PIPEDRIVE_API_TOKEN, PIPEDRIVE_COMPANY_DOMAIN, META_CAPI_TOKEN, META_TEST_EVENT_CODE, TURNSTILE_SECRET_KEY } = process.env
  const ip = req.headers.get('x-nf-client-connection-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim()

  // Checked before anything reaches Pipedrive or Meta, so a flood of fake sign-ups can't fill the CRM
  // or teach the ads to find bots
  if (TURNSTILE_SECRET_KEY) {
    let passed = false
    try {
      passed = await turnstilePassed(TURNSTILE_SECRET_KEY, lead.turnstileToken, ip)
    } catch (err) {
      console.error('lead: Turnstile check failed', err)
    }
    if (!passed) return json(400, { error: 'We couldn’t confirm you’re not a bot. Please try again.' })
  } else {
    console.warn('lead: TURNSTILE_SECRET_KEY is not set, skipping the bot check')
  }

  if (!PIPEDRIVE_API_TOKEN || !PIPEDRIVE_COMPANY_DOMAIN) {
    console.error('lead: PIPEDRIVE_API_TOKEN or PIPEDRIVE_COMPANY_DOMAIN is not set')
    return json(500, { error: FAILED })
  }

  // 1. Pipedrive: the lead only counts once the person is saved, so a failure here is shown to the visitor
  const base = `https://${PIPEDRIVE_COMPANY_DOMAIN}.pipedrive.com/api/v2`
  const pipedrive = async (path, init = {}) => {
    const res = await fetch(`${base}${path}`, {
      ...init,
      headers: { 'x-api-token': PIPEDRIVE_API_TOKEN, ...(init.body && { 'content-type': 'application/json' }) },
    })
    if (!res.ok) throw new Error(`${init.method || 'GET'} ${path.split('?')[0]} ${res.status}: ${await res.text()}`)
    return res.json()
  }

  try {
    const fields = await pipedriveFields(base, PIPEDRIVE_API_TOKEN)
    for (const [role, id] of Object.entries(fields.labelIds)) {
      if (id == null) console.warn(`lead: no Pipedrive person label named "${role}"`)
    }
    if (!fields.utmSourceKey || !fields.utmCampaignKey) console.warn('lead: Pipedrive person field utm_source or utm_campaign not found')

    const search = await pipedrive(`/persons/search?${new URLSearchParams({ term: lead.email, fields: 'email', exact_match: 'true', limit: '1' })}`)
    const existingId = foundPersonId(search)

    if (existingId == null) {
      await pipedrive('/persons', { method: 'POST', body: JSON.stringify(pipedrivePerson(lead, fields)) })
    } else {
      const { data: existing } = await pipedrive(`/persons/${existingId}`)
      const update = pipedrivePersonUpdate(existing || {}, lead, fields)
      if (update) await pipedrive(`/persons/${existingId}`, { method: 'PATCH', body: JSON.stringify(update) })
    }
  } catch (err) {
    console.error('lead: Pipedrive failed', err)
    return json(502, { error: FAILED })
  }

  // 2. Meta: attribution only, so a failure is logged and the visitor still sees success
  if (META_CAPI_TOKEN) {
    const version = process.env.META_GRAPH_VERSION || 'v25.0'
    const event = metaLeadEvent(lead, {
      cookieHeader: req.headers.get('cookie'),
      ip,
      userAgent: req.headers.get('user-agent'),
    })
    try {
      const res = await fetch(`https://graph.facebook.com/${version}/${process.env.META_PIXEL_ID || META_PIXEL_ID}/events`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          data: [event],
          access_token: META_CAPI_TOKEN,
          ...(META_TEST_EVENT_CODE && { test_event_code: META_TEST_EVENT_CODE }),
        }),
      })
      if (!res.ok) console.error('lead: Meta Conversions API', res.status, await res.text())
    } catch (err) {
      console.error('lead: Meta Conversions API failed', err)
    }
  } else {
    console.warn('lead: META_CAPI_TOKEN is not set, skipping the Conversions API')
  }

  return json(200, { ok: true, eventId: lead.eventId })
}
