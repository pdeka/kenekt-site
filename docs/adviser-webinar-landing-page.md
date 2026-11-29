# Adviser webinar landing page: setup notes

Copied from the Claude doc "Agent webinar landing page: setup notes" (https://claude.ai/artifact/LZeDwwY4zjG6W1sgLmLEzu), Nov 29, 2026.

## Overview

A Facebook-ads landing page at `/adviser-webinar` registers people for the Kenekt webinar. Each sign-up becomes a Pipedrive **person** (or updates the person already there with that email) and a Meta Conversions API `Lead` event. It is built but not live: the code is committed and pushed on the `clickfunnel-landing-pages` branch of the kenekt-site repo (latest commit d2be39b).

- **Content** comes from the "Agent landing page" PDF. The layout borrows the structure of the KingKong strategy-session page (form as the focus, ask repeated at the end) in Kenekt's own design.
- **Tested** with stand-in Pipedrive, Meta and Cloudflare servers (10 groups of checks pass) and by submitting the form in Chrome, including with Cloudflare's Turnstile test key. Not yet run against the real Pipedrive, Meta or Cloudflare accounts.

## The page

The page has one job, registering for the webinar, so it drops the site menu and repeats the ask at the end.

1. **Header:** the Kenekt "Logo Mark On Yellow" (from the brand drive) and a "WhatsApp us" button that opens a chat with 0420 984 257. No menu and no phone number.
2. **Hero:** one brand-gold (`#fdc140`) band shared with the header, to match the Facebook ads. It holds a "Free live webinar" badge, the headline "Scale your property deals with wholesale & off-market H&L stock", the intro, a "For property advisers, mortgage brokers, buyers agents & project sales partners" line, three figures (70+ verified suppliers, white-label packs, support through to settlement) and the tagline. The form sits in a white card beside it; on phones it follows the copy, with spacing tightened so the form's heading shows on the first screen.
3. **Webinar preview:** the PDF's six points as numbered white cards.
4. **Closing panel:** a dark panel with "Get clarity on whether Kenekt is the missing piece to grow your business" and a button back to the form.
5. **Footer:** the standard site footer.

The estate road map from the Insights pages runs behind the whole page, from header to footer.

The page is `noindex` and left out of the sitemap, as is usual for ad landing pages.

## What happens on submit

One submission creates (or updates) a Pipedrive person, then sends Meta a `Lead` event from both the browser and the server, matched by a shared event ID so it counts once.

```
Form ──POST──▶ /.netlify/functions/lead ──▶ bot checks + Turnstile ──▶ Pipedrive (search by email → create or update)
  │                                                                          │
  └── browser Pixel Lead (eventID) ◀── success                               └──▶ Meta Conversions API Lead (same event_id)
```

- **Form:** full name, email, phone and "I am a…" (Agent, Builder, Land Developer or Buyer). `utm_source`, `utm_campaign` and the Facebook click ID are read from the page address. It also sends how long the visitor took to fill it in and a Cloudflare Turnstile token.
- **Bot checks,** before anything reaches Pipedrive or Meta: requests from other sites, bodies over 8 KB, the hidden trap field and submissions under 1.5 seconds are turned away, and the Turnstile token is verified with Cloudflare. Turnstile is invisible for most visitors; Cloudflare only shows a checkbox when it can't tell. Until its keys are set, the form still works and that check is skipped.
- **Pipedrive:** the email is searched first. A new email creates a person (not a lead) with name, email, phone in `+61` format, the matching person label and the two UTM fields. An email already there updates that person instead: the new role label and phone are added alongside the existing ones, the UTM fields take the latest values, and name and email are left alone.
- **Meta:** a `Lead` event to Pixel `1841460535946656`, with the email, phone and name hashed, plus the `_fbp`/`_fbc` cookies, IP address and browser details.
- **Failures:** Pipedrive runs first. If it fails, the visitor sees an error with the 1300 number and Meta is skipped. If only Meta fails, the error is logged and the visitor still sees success.

## Setup steps

Five steps stand between the built page and real leads: Pipedrive setup, a Cloudflare Turnstile widget, Netlify keys, a field check, and test submissions.

- [ ] **Pipedrive:** create the person labels Agent, Builder, Land Developer and Buyer, and person custom fields named utm_source and utm_campaign. The function finds them by name, ignoring case and spacing, so no IDs need copying.
- [ ] **Cloudflare Turnstile:** in the Cloudflare dashboard, Turnstile → Add widget, mode Managed, hostnames `kenekt.app` and `www.kenekt.app` (add the Netlify deploy-preview host to test there). It gives a site key and a secret key.
- [ ] **Netlify keys:** add the environment variables below under Site configuration → Environment variables, then redeploy, since the Turnstile site key is built into the page. Add them in Netlify directly; never paste them into chat.
- [ ] **Field check:** run the check script below. It lists the label and field IDs it finds and flags anything missing, without creating anything.
- [ ] **Test submissions:** on the branch's Netlify deploy preview, submit the form, then confirm the person in Pipedrive and the event in Meta's Test events. Submit again with the same email and a different role: the person should be updated, not duplicated.

| Variable | Where to get it | Needed |
| --- | --- | --- |
| `PIPEDRIVE_API_TOKEN` | Pipedrive → Personal preferences → API | Yes |
| `PIPEDRIVE_COMPANY_DOMAIN` | The `kenekt` part of `kenekt.pipedrive.com` | Yes |
| `META_CAPI_TOKEN` | Events Manager → the Pixel → Settings → Conversions API → Generate access token | Yes, for Meta |
| `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile → the widget → Secret key | Yes, for the bot check |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare → Turnstile → the widget → Site key | Yes, for the bot check |
| `META_TEST_EVENT_CODE` | Events Manager → Test events | Only while testing; remove before running ads |
| `META_GRAPH_VERSION` | Defaults to `v25.0`, supported until July 2028 | No |

```
PIPEDRIVE_API_TOKEN=… PIPEDRIVE_COMPANY_DOMAIN=kenekt node scripts/check-pipedrive-fields.mjs
```

The exact property names in Pipedrive's field list could not be confirmed from its docs, which is why the check script is the real test.

## Notes and open decisions

- **Duplicates, now handled:** the function searches Pipedrive by email and updates the existing person rather than creating a second one. Confirm it on a real repeat sign-up, since Pipedrive's docs don't show the full search response.
- **Page address:** `/adviser-webinar`. If old ads point at the ClickFunnels `/new-agent-webinar-landing`, a redirect can send that address here, or the page can be renamed to match.
- **Local testing:** `npm run dev` doesn't run Netlify functions, so the form shows an error locally. Test on the deploy preview.
- **Shared Pixel ID:** the Pixel ID moved into `app/site.js`, so the site layout and the function use one value.
- **Hero wording:** the "Free live webinar" badge assumes the webinar is free and live; confirm before the ads run. A date and time in the badge would help sign-ups most.
- **1300 number:** the error shown when Pipedrive fails still says "call 1300 536 358", and the shared site footer keeps its 1 300 KENEKT button.
- **Rate limit:** a per-IP limit on the function (for example 5 a minute) isn't added. Netlify offers one, depending on the plan.

| File | What it holds |
| --- | --- |
| `app/adviser-webinar/page.jsx`, `landing.css` | The page and its styles |
| `components/LeadForm.jsx` | The form, UTM capture, fill timing, Turnstile widget and browser Pixel event |
| `lib/lead.js` | Validation, Pipedrive create and update bodies, Meta event, hashing |
| `netlify/functions/lead.mjs` | The server function: bot checks, Turnstile, Pipedrive search/create/update, Meta |
| `scripts/check-pipedrive-fields.mjs` | Pre-launch check of labels and fields |
| `app/site.js`, `app/layout.jsx` | Shared Pixel ID |
| `public/assets/logo/kenekt-mark-on-yellow.svg` | Header logo, copied from the brand drive |
| `app/globals.css` | Estate map styles shared with the Insights pages |
