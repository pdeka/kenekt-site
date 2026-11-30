'use client'

import { useEffect, useRef, useState } from 'react'

const ROLES = ['Agent', 'Builder', 'Land Developer', 'Buyer']
const PRIVACY_URL = 'https://portal.kenekt.com.au/policies/privacy'

// Cloudflare Turnstile bot check; the form works without it until the key is set in Netlify
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
let turnstileScript

function loadTurnstile() {
  turnstileScript ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = () => {
      turnstileScript = undefined
      reject(new Error('Turnstile failed to load'))
    }
    document.head.appendChild(script)
  })
  return turnstileScript
}

/**
 * Landing page sign-up form. Posts to the lead function (Pipedrive person + Meta Conversions API)
 * and, once saved, fires the browser Pixel's Lead event with the same event id so Meta counts it once.
 * With thankYouUrl, the visitor then goes on to that page; without it, the form shows a confirmation.
 */
export default function LeadForm({ submitLabel = 'Register for the webinar', contentName, thankYouUrl }) {
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')
  const trackingRef = useRef({})
  const doneRef = useRef(null)
  const openedAtRef = useRef(0)
  const turnstileRef = useRef(null)
  const widgetRef = useRef(null)
  const tokenRef = useRef('')

  // utm_source, utm_campaign and the ad click id come from the address the ad sent the visitor to
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    trackingRef.current = {
      utm_source: params.get('utm_source') || '',
      utm_campaign: params.get('utm_campaign') || '',
      fbclid: params.get('fbclid') || '',
    }
    openedAtRef.current = Date.now()
  }, [])

  // Invisible for most visitors: Cloudflare only shows a checkbox when it can't tell on its own
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return
    let cancelled = false
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !turnstileRef.current) return
        widgetRef.current = turnstile.render(turnstileRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          appearance: 'interaction-only',
          callback: (token) => (tokenRef.current = token),
          'expired-callback': () => (tokenRef.current = ''),
          'error-callback': () => (tokenRef.current = ''),
        })
      })
      .catch(() => {})
    return () => {
      cancelled = true
      if (widgetRef.current != null) window.turnstile?.remove(widgetRef.current)
      widgetRef.current = null
    }
  }, [])

  // Each Turnstile token works once, so a failed attempt needs a fresh one
  function resetTurnstile() {
    tokenRef.current = ''
    if (widgetRef.current != null) window.turnstile?.reset(widgetRef.current)
  }

  useEffect(() => {
    if (status === 'done') doneRef.current?.focus()
  }, [status])

  async function onSubmit(event) {
    event.preventDefault()
    if (status === 'sending') return
    const form = new FormData(event.currentTarget)
    if (!role) {
      setError('Please choose which best describes you.')
      return
    }
    if (TURNSTILE_SITE_KEY && !tokenRef.current) {
      setError('Just a moment while we check your connection, then try again.')
      return
    }

    const eventId = crypto.randomUUID()
    setStatus('sending')
    setError('')
    try {
      const res = await fetch('/.netlify/functions/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: form.get('name'),
          email: form.get('email'),
          phone: form.get('phone'),
          role,
          website: form.get('website'),
          event_id: eventId,
          page_url: window.location.href,
          elapsed_ms: Date.now() - openedAtRef.current,
          turnstile_token: tokenRef.current,
          ...trackingRef.current,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Something went wrong. Please try again.')

      window.fbq?.('track', 'Lead', { content_name: contentName, lead_type: role }, { eventID: eventId })
      setStatus('done')
      // A moment for the Pixel's request to leave before the page changes; the server event is already sent
      if (thankYouUrl) setTimeout(() => window.location.assign(thankYouUrl), 400)
    } catch (err) {
      setError(err.message)
      setStatus('idle')
      resetTurnstile()
    }
  }

  if (status === 'done') {
    return (
      <div className="lead-done" role="status">
        <h3 ref={doneRef} tabIndex={-1}>You’re registered</h3>
        <p>Thanks! We’ll be in touch shortly with the webinar details.</p>
      </div>
    )
  }

  return (
    <form className="lead-form" onSubmit={onSubmit}>
      <label>
        <span>Full name</span>
        <input name="name" type="text" autoComplete="name" required />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        <span>Phone</span>
        <input name="phone" type="tel" autoComplete="tel" inputMode="tel" required />
      </label>

      <fieldset>
        <legend>I am a…</legend>
        <div className="lead-roles">
          {ROLES.map((option) => (
            <label key={option} className="lead-role">
              <input type="radio" name="role" value={option} checked={role === option} onChange={() => setRole(option)} required />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Hidden from people; bots that fill every field get caught by it */}
      <label className="lead-trap" aria-hidden="true">
        Website
        <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      {TURNSTILE_SITE_KEY && <div className="lead-turnstile" ref={turnstileRef}></div>}

      <p className="lead-error" role="alert">{error}</p>

      <button className="pill pill-blue" type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : submitLabel}
        <lord-icon
          src="https://cdn.lordicon.com/cyvvyiob.json"
          trigger="hover"
          state="hover-pinch"
          colors="primary:#4be1ec,secondary:#cb5eee"
          stroke="bold"
          style={{ width: 24, height: 24 }}
        ></lord-icon>
      </button>

      <p className="lead-privacy">
        By registering you agree to Kenekt contacting you about the webinar and our services. See our{' '}
        <a href={PRIVACY_URL} target="_blank" rel="noopener">privacy policy</a>.
      </p>
    </form>
  )
}
