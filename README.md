# Hybrid Doctorate — landing page (`hdp.ashathehope.in`)

A self-contained static landing page for the **Hybrid Professional Doctorate in Alternative
Therapy & Holistic Healing** (Asha The Hope × South American International University).

- No build step, no framework, no external image hotlinks — all logos, photos, faculty
  portraits and video posters live in `assets/`.
- All programme facts, copy, faculty, 10 disciplines, 6-research-step breakdown, 16 FAQs,
  fee/booking details and the "professional doctorate, not a UGC PhD" disclaimers from the
  original `hdp.ashathehope.in` page are preserved.
- The original page's 16 broken gallery images (`/admin_images/gallery/…` → 404) are fixed
  here with local copies, joined by 12 new photos from the **22nd HDAT & Convocation** and
  the **23rd HDAT meet at the office** (November 2026) that lead the gallery and hero slider.
- Fonts (Newsreader + Inter Tight) load from Google Fonts with system fallbacks.

> **Setting everything up from scratch?** See [`SETUP.md`](./SETUP.md) — a step-by-step
> fresh-start guide for new Cloudflare Pages hosting, new NeetoCal account, new Razorpay
> account, new Meta Pixel, zero fixed cost, and the launch checklist.

## Files

```
hdp-landing/
├─ index.html              the page
├─ assets/
│  ├─ css/styles.css       design system + responsive layout
│  ├─ js/app.js            interactions + integrations + CONFIG
│  ├─ brand/               7 logos / accreditation marks (webp)
│  ├─ gallery/             28 community photos (the hero slider + "Moments" marquee; newest first)
│  ├─ faculty/             6 faculty portraits
│  └─ video/               3 Vimeo poster frames (portrait 640×1136)
├─ _headers                Cloudflare Pages headers (security + caching)
├─ SETUP.md                fresh-start setup: hosting, NeetoCal, Razorpay, Pixel
└─ README.md
```

## Preview locally

```powershell
cd C:\Users\pavan\Documents\hdp-landing
python -m http.server 8877 --bind 127.0.0.1
# open http://127.0.0.1:8877/
```

## Updating the campaign (single place)

Open `assets/js/app.js` and edit the `CONFIG` block at the top:

```js
var CONFIG = {
  NEETOCAL_URL: 'https://admissions.ashathehope.in/international-doctorate?isSidebarAndCoverImgHidden=true',
  WHATSAPP_URL: 'https://wa.me/918660371460',
  DEADLINE: '2027-06-30T23:59:59+05:30', // ISO-8601 with offset
  COHORT: 'July 2027',
  LAST_DAY: '30 June 2027',
  PIXEL_ID: '1032833796366232',
  BOOKING_VALUE: 99,
  BOOKING_CURRENCY: 'INR',
  HERO_INTERVAL: 4500
};
```

- `NEETOCAL_URL` is applied to every `[data-book-cta]` link on boot.
- `WHATSAPP_URL` is applied to every `wa.me` link on boot.
- `COHORT` and `LAST_DAY` are applied to every `[data-cohort]` / `[data-last-day]`
  element on boot.
- The **current** campaign is the **July 2027** cohort; applications close **30 June 2027**
  (IST), and both countdowns tick down to that moment. When `DEADLINE` passes, every
  countdown switches to its graceful closed message ("This cohort has closed — book a
  call for the next intake"). Set `DEADLINE` to the new intake's closing time and the
  countdown timers switch themselves back on.

For a new intake, also update the hard-coded cohort copy that is not tied to CONFIG:

- Announcement bar + hero floating card + booking section + mobile bar: handled by `data-cohort`.
- The illustrative calendar in the booking panel is re-rendered by `initMiniCalendar()`
  from `COHORT` (month + year); the static HTML fallback in `index.html` is July 2027.
- The fallback `data-cohort` / `data-last-day` values in `index.html` and the footer year
  fallback (search `2027`).

## Integrations

- **Meta Pixel** `1032833796366232` (base code inline in `<head>`):
  - `PageView` on load.
  - `InitiateCheckout` on every `[data-book-cta]` click, with
    `content_name` = `Open-AnnounceApply`, `Open-NavApply`, `Open-HeroApply`,
    `Open-Curriculum`, `Open-SectionApply`, `Open-FooterApply`, `Open-MobileMenu`,
    `Open-MobileBar`, `Open-FaqMore`, value `99`, currency `INR`.
  - `InitiateCheckout` (`content_name: 'BookingCalendarView'`) once, when 35% of the
    `#book` section is visible.
- **Booking** stays an outbound same-tab link to NeetoCal
  (`admissions.ashathehope.in/international-doctorate?isSidebarAndCoverImgHidden=true`) —
  no iframe, so there is no Razorpay domain-check issue and no payment is processed on
  this page. (`?isSidebarAndCoverImgHidden=true` hides NeetoCal's cover image and meeting
  sidebar on the booking page.)
- **Videos** are click-to-load Vimeo facades (`1037911523`, `1037911738`, `1037911828`)
  using the `player.vimeo.com` iframe only after the user presses play.
- **WhatsApp** `+91 86603 71460`, email `admin@ashathehope.in`, SAIU link
  `https://saiuniv.org/sai-twinning-programs`.

## Interactions included

Live aurora announcement band (pulsing cohort chip, shimmering cohort label, live
"closes in" chip driven by `CONFIG.DEADLINE`, pill CTA) · dark glass sticky header with
scroll progress and active-section nav · full-screen mobile
drawer (staggered links, focus-trapped, Esc to close, scroll lock) · dark luminous hero ·
hero photo slider (autoplay, arrows, dots, swipe, keyboard, progress bar, pauses on
hover/hidden tab) · rotating ॐ seal · dual live countdown to 30 June 2027 with closed state ·
accreditation logo marquee · animated stat counters · interactive "Am I eligible?" 3-step
check with personalised next step · discipline category filters with live count and icons ·
interactive 30-month timeline scrubber (tap a phase card to jump) · click-to-load Vimeo
facades + swipeable testimonial carousel with arrows/dots · mobile swipe carousels for
faculty and "Moments" gallery (auto-marquee on desktop) with lightbox (keyboard, swipe,
focus return, counter, captions) · FAQ live search + topic filters + empty state ·
single-open FAQ accordion · responsive comparison table (cards on mobile) · sticky mobile
CTA bar with WhatsApp · desktop WhatsApp button · scroll-reveal · `prefers-reduced-motion`
support · skip link.

## Deploying

This is a plain static site — no build step, no server code — so it runs on any static
host. Two options:

### Cloudflare Pages (current setup)

Upload the contents of this folder as static assets to Cloudflare Pages (free) — see
[`SETUP.md`](./SETUP.md) for the full fresh-account walkthrough. `_headers` is picked up by
Cloudflare Pages; if your host ignores it, the page still works. The canonical URL and
Open Graph URLs currently point to `https://international-doctorate.ashathehope.in/` — update them (and
`CONFIG` in `assets/js/app.js`) if you deploy on a new domain / new NeetoCal link.

### GitHub Pages (free, no separate host)

1. Create a repository on GitHub (e.g. `hdp-landing`) and push this folder to the `main`
   branch. Keep `index.html` and the `assets/` folder at the repository root.
2. In the repository, open **Settings → Pages** → **Build and deployment**:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` and folder `/ (root)` → **Save**
3. GitHub publishes the site at `https://<username>.github.io/<repo>/` within a minute or
   two (check the **Actions** tab / Pages settings for the URL).
4. Optional custom domain: in **Settings → Pages → Custom domain** enter
   `international-doctorate.ashathehope.in`, then point a DNS `CNAME` record for `hdp` to
   `<username>.github.io` and tick **Enforce HTTPS** once the certificate is issued.

Notes for GitHub Pages:

- `.nojekyll` is included at the root so GitHub serves every file as-is (no Jekyll
  processing). `_headers` is ignored by GitHub Pages — that only affects cache/security
  headers, not the page itself.
- GitHub Pages is case-sensitive: keep file and folder names exactly as they are
  (`assets/gallery/...`, lower-case). All paths in this project are relative and match
  exact case, so the site works from a project subpath (`/hdp-landing/`) as well as from a
  custom domain root.
- Until the custom domain is attached, the page still loads fine from
  `github.io/<repo>/`; canonical / Open Graph URLs just keep pointing at
  `https://international-doctorate.ashathehope.in/` (which is what you want once that domain is on Pages).
- To update the site later, push changed files to `main`; Pages redeploys automatically
  (browsers may cache assets for up to a week, so a hard refresh may be needed).
