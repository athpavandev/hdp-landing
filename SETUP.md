# Fresh Start Setup — Everything New, Zero Fixed Cost

This guide sets up the **entire stack from scratch** — new Cloudflare account, new NeetoCal
account, new Razorpay account, new Meta Pixel — without touching or needing access to any
existing account.

You will end up with:

```
Visitor
  │
  ▼
Landing page  ──►  Cloudflare Pages (new account, free)
  │                 https://<project>.pages.dev   ← ₹0, live in 5 minutes
  │                 (optional: your own domain, e.g. hdp.yourdomain.com)
  │
  ├─ "Book an admissions call" CTA (9 buttons)
  │     └─► Meta Pixel: InitiateCheckout (₹99, INR)
  │         then same-tab navigation to ↓
  │
  ▼
NeetoCal (new account, free plan)
  https://<workspace>.neetocal.com/hdp
  (optional custom domain, e.g. admissions.yourdomain.com)
  │
  ├─ 30-minute 1:1 admissions call
  ├─ ₹99 paid booking → Razorpay (new account) → your bank account
  ├─ Google Calendar + Google Meet (free) for slots & video link
  └─ Meta Pixel connected → sends ViewContent, AddToCart,
     InitiateCheckout, AddPaymentInfo, Purchase, Schedule
```

**Total fixed monthly cost: ₹0.** The only per-use cost is Razorpay's transaction fee
(2% + 18% GST on the fee) when someone actually pays ₹99. A custom domain is optional and
is the only thing that would cost money if you don't already own one.

---

## 0. Fill-in worksheet (keep this handy)

Write down each value as you create it — you'll paste these into the landing page at Step 6.

| What | Your value (fill in) | Example |
|---|---|---|
| Cloudflare account email | ______________________ | you@example.com |
| Pages project name | ______________________ | `hdp-landing` |
| Landing page URL | ______________________ | `https://hdp-landing.pages.dev` |
| NeetoCal workspace subdomain | ______________________ | `ashathehope` |
| NeetoCal event slug | ______________________ | `hdp` |
| **NeetoCal booking URL** | ______________________ | `https://ashathehope.neetocal.com/hdp` |
| NeetoCal custom domain (optional) | ______________________ | `admissions.yourdomain.com` |
| Razorpay account email / Merchant ID | ______________________ | |
| **New Meta Pixel ID** | ______________________ | `1234567890123456` |
| New intake deadline (ISO, IST) | ______________________ | `2027-01-31T23:59:59+05:30` |
| New intake label | ______________________ | `January 2027` |
| New last-day label | ______________________ | `31 January 2027` |

---

## 1. Choose your URLs first (this decides the cost)

| Track | Landing page | Booking page | Cost |
|---|---|---|---|
| **A — 100% free, no domain** (recommended to start) | `https://<project>.pages.dev` | `https://<workspace>.neetocal.com/hdp` | **₹0** |
| **B — domain you already control** | `https://hdp.yourdomain.com` | `https://admissions.yourdomain.com` | Domain renewal only (already paid) |
| **C — buy a new domain** | `https://hdp.yournewdomain.com` | `https://admissions.yournewdomain.com` | ~₹500–1,200/year (varies by TLD/registrar) |

- Start with **Track A**. You can add a custom domain later without rebuilding anything —
  both Cloudflare Pages and NeetoCal let you attach a domain at any time.
- If you don't control the DNS for `ashathehope.in`, you cannot use
  `hdp.ashathehope.in` / `admissions.ashathehope.in` — use Track A or a domain you do control.
- HTTPS/SSL is automatic and free on both Cloudflare Pages and NeetoCal.

---

## 2. Cost breakdown

| Item | Cost | Notes |
|---|---|---|
| Cloudflare account + Pages (Free plan) | **₹0** | Unlimited sites, unlimited static requests/bandwidth, 500 builds/month, 100 custom domains/project, free SSL, free `*.pages.dev` URL |
| NeetoCal (Free plan) | **₹0** | Unlimited meeting links, unlimited bookings, unlimited team members, payments, Razorpay integration, Meta Pixel, custom domain, intro pages, reminders. No credit card needed. |
| NeetoCal Pro (optional) | $5/user/month ($30/user/year) | **Only** removes the "Made with NeetoCal" badge and adds custom CSS. Not needed for anything in this guide. |
| Razorpay account | **₹0** setup, ₹0 AMC | 2% + 18% GST per successful domestic transaction. On ₹99: fee ≈ **₹2.34**, you receive ≈ **₹96.66**. International cards up to 3% + GST. |
| Google Calendar + Google Meet | **₹0** | For availability, booking sync and video-call links |
| Meta Pixel / Events Manager | **₹0** | New pixel is free |
| WhatsApp `wa.me` links | **₹0** | No WhatsApp Business API needed |
| Vimeo embeds | **₹0** | Existing videos, loaded only on click |
| Domain (optional) | ₹0 if using `*.pages.dev` / `*.neetocal.com` | Only pay if you want a custom domain |

> **Zero-fee payment alternative:** NeetoCal can also collect UPI manually (no Razorpay, no
> gateway fee) — see Section 5.5. It requires you to verify each transaction ID by hand and
> confirm the booking. Razorpay is recommended because it auto-confirms cards, UPI,
> netbanking and wallets.

---

## 3. Order of operations (and what has waiting time)

| Step | What | Time | Can run in parallel? |
|---|---|---|---|
| 1 | Create Cloudflare account + deploy landing page | ~10 min | Yes |
| 2 | Create NeetoCal account, event, intro page | ~20 min | Yes |
| 3 | Create Razorpay account + submit KYC | ~20 min | Yes |
| 4 | Add NeetoCal website in Razorpay + submit for review | ~5 min | After 2 & 3 |
| — | **Wait: Razorpay KYC + website approval** | **24–48 h** (sometimes longer) | — |
| 5 | Connect Razorpay inside NeetoCal, set ₹99 price | ~5 min | After approval |
| 6 | Create Meta Pixel, connect to NeetoCal + landing page | ~15 min | Yes |
| 7 | Update landing page CONFIG + pixel + URLs, redeploy | ~10 min | After 2 & 6 |
| 8 | End-to-end test booking + refund + pixel check | ~20 min | After 5 |
| 9 | (Optional) Custom domains for Pages and NeetoCal | 24–48 h DNS | Anytime |

**Fastest path:** do Steps 1–4 and 6 today, then finish Steps 5, 7, 8 once Razorpay approves
your website.

---

## 4. Step 1 — Host the landing page on Cloudflare Pages (new account)

### 4.1 Create the account

1. Go to <https://dash.cloudflare.com/sign-up> (or <https://dash.cloudflare.com/sign-up/workers-and-pages>).
2. Sign up with an email you control and verify it. **No credit card is required** — stay on
   the Free plan and skip any upgrade prompts.

### 4.2 Deploy the folder (drag & drop — simplest)

1. In the dashboard left sidebar open **Workers & Pages**.
2. Click **Create application** → **Get started** (under Pages) → **Drag and drop your files**
   (also labelled **Upload assets**).
3. Project name: e.g. `hdp-landing` → this becomes `https://hdp-landing.pages.dev`
   (if the name is taken, Cloudflare adds a suffix — note the final URL).
4. Open `C:\Users\pavan\Documents\hdp-landing\` in File Explorer. Select the **contents**
   (`index.html`, `_headers`, `assets` folder, and optionally `README.md` / `SETUP.md`) and
   drag them into the upload box.
   - `index.html` **must be at the top level** of the upload, not inside a parent folder.
   - `_headers` is a hidden-style file with no extension — make sure it is included; it sets
     security headers and asset caching.
5. Click **Deploy site**. Wait for **Success**.
6. Open `https://<project>.pages.dev` in an incognito window and confirm the new page loads.

### 4.3 Updating the site later

- **Dashboard:** project → **Deployments** → **Create new deployment** → upload the updated
  folder contents again.
- **Wrangler CLI (optional):**
  ```powershell
  cd C:\Users\pavan\Documents\hdp-landing
  npx wrangler login
  npx wrangler pages deploy . --project-name=hdp-landing --branch=main
  ```
- **Git auto-deploy (optional):** if you want every `git push` to publish, create the Pages
  project via **Connect to Git** instead (free GitHub repo; framework preset **None**; build
  command empty; output directory `/`). Note: a Direct Upload project cannot be converted to
  Git later — you'd create a new project.

### 4.4 Custom domain (optional — skip for Track A)

1. Pages project → **Custom domains** → **Set up a custom domain**.
2. Enter the hostname, e.g. `hdp.yourdomain.com` → **Continue**.
3. If the domain's DNS is already in this Cloudflare account, Cloudflare creates the record
   automatically → wait for **Active**.
4. If DNS is elsewhere (e.g. Hostinger/GoDaddy), add a **CNAME** there:
   `hdp` → `<project>.pages.dev`. For an apex domain (`yourdomain.com`), add the domain as a
   zone in Cloudflare and switch nameservers.
5. SSL is issued automatically. Don't create the CNAME before adding the domain in Pages.

---

## 5. Step 2 — NeetoCal (new account, free plan)

### 5.1 Create the workspace

1. Go to <https://www.neeto.com/neetocal> → **Sign up / Get started** (free plan, no card).
2. Sign up with the email that should own the booking system (use an organisation email if
   this belongs to Asha The Hope, so you're not locked to a personal inbox).
3. Choose a workspace name / subdomain, e.g. `ashathehope` → your booking pages will live at
   `https://ashathehope.neetocal.com/...`. If it's taken, pick a close variant and note it.
4. Set your timezone to **Asia/Kolkata** (Profile / My preferences → timezone).
5. Connect **Google Calendar** (Integrations → Google Calendar) so busy times are blocked and
   bookings are added to your calendar. Google Meet can be used as the meeting location.

### 5.2 Set availability

1. Left sidebar → **Availabilities**.
2. Set the weekly hours when admissions calls can be booked (e.g. Mon–Sat, 10:00–18:00 IST),
   with a buffer between calls if needed.
3. Add holidays / blocked dates as required.

### 5.3 Create the ₹99 admissions-call event

1. Left sidebar → **Scheduling links** → **Add new scheduling link** → **One-on-one** →
   **Continue**.
2. **What** tab:
   - Name: e.g. `Hybrid Doctorate — Admissions Call`
   - Slug: `hdp` → public URL becomes `https://<workspace>.neetocal.com/hdp`
   - Duration: **30 minutes**
   - Description: mention the ₹99 admissions call for the Hybrid Professional Doctorate
     (Asha The Hope × SAIU).
3. **Where** tab: choose **Google Meet** (or Zoom / video call / phone).
4. **Host** tab: confirm yourself as host.
5. **Theme** tab: upload the Asha The Hope logo, set brand colour if desired.
6. **Settings** tab → **Questions**: collect at least Name, Email, Phone; add helpful
   dropdowns such as "Which discipline interests you?" (the 10 disciplines) and "Highest
   qualification". Keep required fields minimal to reduce drop-off.
7. **Settings** tab → **Accept payments**: you'll turn on **Razorpay** and set **₹99 / INR**
   here after Step 3–5 (Section 5.4). You can also set a buffer/lead time under the
   scheduling settings.
8. Click **Save changes**.

### 5.4 Build the Intro page (required for Razorpay approval)

Razorpay reviews the page at your NeetoCal address and rejects it if it looks like sample
text or "under development". Fix that before submitting the website to Razorpay:

1. Left sidebar → **Intro pages** → **Homepage**.
2. **Basic info** tab → select your paid scheduling link (the ₹99 `hdp` event) → **Save
   changes**. The page will then list the service with its duration and price.
3. **Style** tab → click each section that still shows sample text (e.g. About us) → replace
   with real copy about Asha The Hope, the Hybrid Doctorate and the admissions call → **Publish**.
4. Open `https://<workspace>.neetocal.com` in an incognito window and confirm it shows real
   content and the ₹99 call.

### 5.5 Connect Razorpay and set the price (after Section 5 approval)

1. **Admin panel** → **Payment integrations** → **Razorpay** → **Connect Razorpay**.
2. Log in to your new Razorpay account (or create it — Section 5) and click **Authorize**.
   You'll be redirected back to NeetoCal.
3. Open your `hdp` scheduling link → **Settings** tab → **Accept payments** card → turn on
   **Razorpay** → set price **99**, currency **INR** → **Save changes**.
4. Open the public link in an incognito window: the booking page should show **₹99** and
   Razorpay as the payment option.

**If Razorpay is not approved yet (or you want zero gateway fee):** use NeetoCal's manual
UPI option instead:

1. **Admin panel** → **Payment integrations** → **UPI** → **Connect UPI** → enter your UPI ID.
2. On the `hdp` link → **Settings** → **Accept payments** → enable **UPI** → price **₹99** →
   save.
3. The booker scans the QR / pays, enters the UPI transaction ID, and submits.
4. You verify the transaction in your bank/UPI app, then **My bookings** → open the booking →
   **Confirm payment** → **Confirm**. Status becomes **Paid**.
5. You can switch to Razorpay later; both can coexist.

### 5.6 Meta Pixel in NeetoCal

1. **Admin panel** → **Other Integrations** → **Meta Pixel**.
2. Paste your new Pixel ID (created in Section 7) → **Connect**.
3. Leave **Send booking events to Meta** **ON** (it is on by default).
4. Optional: leave "Send client details along with booking events" off unless your privacy
   policy covers it.
5. This single workspace pixel covers your intro page and scheduling links.

### 5.7 Custom domain for NeetoCal (optional — skip for Track A)

1. **Admin panel** → **Custom domain** → **Add custom domain** → enter e.g.
   `admissions.yourdomain.com` → **Continue**.
2. Copy the CNAME target NeetoCal shows.
3. In Cloudflare DNS for your domain: **DNS → Records → Add record** → type **CNAME**,
   name = the subdomain, target = the value from NeetoCal, **Proxy status = DNS only**
   (grey cloud, i.e. disable proxy) → **Save**.
4. Back in NeetoCal click **Validate**. Wait up to 24–48 h for validation and the SSL
   certificate; you'll get an email when it's active.
5. Your existing `*.neetocal.com` links keep working; the custom domain is added on top.
6. Remember to add the custom domain to Razorpay's approved website list too (Section 5.3).

### 5.8 Copy the booking link

Your public link is:

```
https://<workspace>.neetocal.com/hdp
```

(or `https://admissions.yourdomain.com/hdp` once the custom domain is active).

The landing page appends `?isSidebarAndCoverImgHidden=true` to hide NeetoCal's sidebar and
cover image — keep that query string when you paste the link into `CONFIG`.

---

## 6. Step 3 — Razorpay (new account)

### 6.1 Sign up

1. Go to <https://razorpay.com/> → **Get Started / Sign Up**.
2. Enter your email or 10-digit mobile → create a password → verify the OTP.
3. Select the **business type** that matches who will receive the money:
   - **Individual / unregistered business** — personal PAN, CKYC/Aadhaar, personal bank
     account. Simplest if you're a freelancer/individual.
   - **Sole proprietorship** — proprietor PAN, 2 business proofs (e.g. Udyam/MSME, GST,
     shop & establishment, postpaid mobile bill), bank details.
   - **Company / LLP / Trust / Society** — entity PAN, incorporation/registration documents,
     signatory KYC, board resolution/authority, bank details.
   > The money settles into the bank account of the entity you onboard, and the PAN/KYC must
   > belong to that entity. Use the organisation's details if the fees should go to
   > Asha The Hope; use your own if you're collecting personally.
4. Complete the basic details (name, mobile OTP, where you accept payments — add the
   NeetoCal link if asked, or choose "Add later").

### 6.2 Complete KYC

1. Enter PAN; Razorpay tries to fetch details via CKYC (mobile OTP) or DigiLocker; otherwise
   upload PAN + Aadhaar/passport/Voter ID.
2. Pick the business category/sub-category.
3. Add the settlement bank account (account number + IFSC). Razorpay deposits ₹1 to verify;
   if that fails you may be asked for a cancelled-cheque video or bank letter.
4. Submit the application and wait for activation. Respond promptly to any Razorpay queries.
   You can explore test mode immediately, but live payments need activation.

### 6.3 Add the NeetoCal website to Razorpay (critical)

Razorpay only accepts payments from websites approved on your account. Until then, checkout
fails with **"Payment blocked as website does not match registered website(s)"**.

1. Razorpay Dashboard → **Account & Settings** → **Business website detail**.
2. Click **Add additional website/app details** → **Proceed to update website/app**.
3. Select **Website** and enter your NeetoCal address **exactly**:
   - `https://<workspace>.neetocal.com` (the root intro page — required)
   - plus `https://admissions.yourdomain.com` if you added a custom domain
   - You do **not** need to add the Cloudflare Pages landing page, because the payment
     happens on NeetoCal, not on the landing page. (If you ever embed NeetoCal on the landing
     page, add the landing page too.)
4. Fill in the form and **Submit website for review**.
5. Wait until the dashboard shows the website as **Approved** — usually **24–48 hours**. A
   "website verified" message is not the same as "approved"; payments keep failing until it
   is approved.
6. NeetoCal also lists the exact addresses to add under **Admin panel → Payment integrations
   → Razorpay → "Add your NeetoCal domain to Razorpay"** — use that list as the source of
   truth.

### 6.4 Connect Razorpay to NeetoCal

1. NeetoCal **Admin panel → Payment integrations → Razorpay → Connect Razorpay**.
2. Log in to Razorpay → **Authorize** → redirected back to NeetoCal.
3. Set the ₹99 price on the `hdp` link (Section 5.5).

### 6.5 Test a real ₹99 booking, then refund it

1. Open the booking link in an incognito window → pick a slot → fill the form → pay ₹99
   (UPI/card).
2. Confirm: Razorpay Dashboard shows the payment captured; NeetoCal shows the booking as
   paid; you receive the confirmation email; the booker receives confirmation + calendar
   invite + Google Meet link.
3. Refund the ₹99 from Razorpay Dashboard (Payments → select payment → Refund) or from
   NeetoCal's booking panel. Note the ~₹2.34 Razorpay fee on the test transaction is
   typically not returned — a cheap end-to-end test.
4. Cancel/delete the test booking in NeetoCal if you don't want it on your calendar.

---

## 7. Step 4 — Meta Pixel (new)

### 7.1 Create the pixel

1. Go to <https://business.facebook.com/events_manager> → **Connect data source** → **Web**.
2. Name it (e.g. `Asha The Hope — HDP`).
3. When asked how to connect your website, choose **Meta Pixel** (no code needed for
   NeetoCal; NeetoCal loads it for you).
4. When asked for your website, enter your NeetoCal address without a slug:
   `https://<workspace>.neetocal.com` (or your custom NeetoCal domain).
5. Create it, then copy the numeric **Pixel ID** (Events Manager → Data sources → select
   pixel → ID under the name).

### 7.2 Connect the pixel to NeetoCal

**Admin panel → Other Integrations → Meta Pixel** → paste the ID → **Connect** → keep
**Send booking events to Meta** ON.

NeetoCal will then send the full booking funnel to this pixel:

| Event | When |
|---|---|
| `ViewContent` | Intro page / scheduling link opened |
| `AddToCart` | Time slot picked |
| `InitiateCheckout` | Booking details filled |
| `AddPaymentInfo` | Payment submitted |
| `Purchase` | Paid booking completed (carries value + currency) |
| `Schedule` | Booking placed (sent alongside Purchase) |

### 7.3 Put the same pixel on the landing page

The landing page has the pixel hard-coded in two places in `index.html` and referenced in
`CONFIG` in `assets/js/app.js`:

- `index.html` line ~59: `fbq('init', '1032833796366232');` → replace with new ID
- `index.html` line ~62: `...tr?id=1032833796366232&ev=PageView...` → replace with new ID
- `assets/js/app.js` line ~22: `PIXEL_ID: '1032833796366232'` → replace with new ID

The landing page fires:

- `PageView` on load
- `InitiateCheckout` (value 99, INR, `content_name` = which CTA was clicked) on every
  `[data-book-cta]` click
- `InitiateCheckout` (`content_name: 'BookingCalendarView'`) once when 35% of the `#book`
  section is visible

> **Note on duplicate event names:** both the landing page and NeetoCal send
> `InitiateCheckout`. They represent different steps (CTA click vs. booking-details filled),
> so the count is the sum of both. For ad optimisation use **`Purchase`** or **`Schedule`**
> from NeetoCal as the conversion event. If you'd prefer the landing page event to have a
> distinct name (e.g. `Lead` or a custom event), that's a one-line change in
> `assets/js/app.js` — ask and I'll change it.

### 7.4 Verify

1. Install **Meta Pixel Helper** (Chrome extension) and open **Events Manager → Test events**.
2. Open the landing page in an incognito window without ad-blockers → `PageView` appears.
3. Click a booking CTA → `InitiateCheckout` appears, then the NeetoCal page opens →
   `ViewContent` appears.
4. Complete a test booking (Section 6.5) → `AddToCart`, `InitiateCheckout`,
   `AddPaymentInfo`, `Purchase`, `Schedule` appear in Test Events.

---

## 8. Step 5 — Point the landing page at the new stack

All edits are in `C:\Users\pavan\Documents\hdp-landing\`.

### 8.1 `assets/js/app.js` — `CONFIG` block (top of file)

```js
var CONFIG = {
  NEETOCAL_URL: 'https://<workspace>.neetocal.com/hdp?isSidebarAndCoverImgHidden=true',
  WHATSAPP_URL: 'https://wa.me/918660371460',
  DEADLINE: '2027-01-31T23:59:59+05:30',   // new intake closing time, IST
  COHORT: 'January 2027',                  // new intake label
  LAST_DAY: '31 January 2027',             // last-day label
  PIXEL_ID: '<new pixel id>',
  BOOKING_VALUE: 99,
  BOOKING_CURRENCY: 'INR',
  HERO_INTERVAL: 4500
};
```

- `NEETOCAL_URL` is applied to all 9 `[data-book-cta]` links on page load.
- `WHATSAPP_URL` is applied to every `wa.me` link on load.
- `COHORT` / `LAST_DAY` replace every `[data-cohort]` / `[data-last-day]` label on load.
- `DEADLINE` drives both countdowns. The current value (`2027-06-30`) is the July 2027
  intake closing time. Set the new intake's closing time in
  `YYYY-MM-DDTHH:MM:SS+05:30` format; when it passes, the countdowns switch to the graceful
  "cohort closed" message until you set the next one.

### 8.2 `index.html` — find & replace

| Find | Replace with | Why |
|---|---|---|
| `1032833796366232` (2 places) | new Pixel ID | Pixel init + noscript fallback |
| `https://admissions.ashathehope.in/international-doctorate?isSidebarAndCoverImgHidden=true` (10 places) | new NeetoCal URL | Fallback hrefs before JS runs / for no-JS |
| `https://international-doctorate.ashathehope.in/` (canonical + `og:url`) | new landing page URL | SEO / social sharing |
| `https://international-doctorate.ashathehope.in/assets/gallery/hdat22-convocation-graduates.jpg` (`og:image` + `twitter:image`) | `<new landing page URL>/assets/gallery/hdat22-convocation-graduates.jpg` | Social preview image |
| `July 2027` (fallback copy) | new intake month | Announcement, hero card, booking copy, sample calendar (JS re-renders the calendar from `CONFIG.COHORT`) |
| `wa.me/918660371460` / `admin@ashathehope.in` | only if these change | WhatsApp / email |

The booking panel's sample calendar (`mc-month` and the date grid) is illustrative — update
its month label and dates to match the new intake.

### 8.3 Redeploy

Upload the updated folder to Cloudflare Pages again (Section 4.3). HTML is served with
`max-age=0, must-revalidate`, so the new version shows on refresh; assets are cached for 7
days, so if you replace an image with the same filename, bump the filename or purge cache.

> **Want me to make these edits?** Send me the new NeetoCal link, new Pixel ID, landing page
> URL/domain (if any) and the new intake deadline/cohort, and I'll update the files and
> redeploy-ready them.

---

## 9. Step 6 — End-to-end launch checklist

**Landing page**
- [ ] `https://<project>.pages.dev` loads over HTTPS with no console errors.
- [ ] DevTools → Network shows no 404s (CSS, JS, 7 logos, 28 gallery photos, 6 faculty
      portraits, 3 video posters).
- [ ] All 9 booking buttons open the **new** NeetoCal link in the same tab.
- [ ] WhatsApp buttons open `wa.me/918660371460`; email link opens `mailto:admin@ashathehope.in`.
- [ ] Hero slider, discipline filters, FAQ accordion, gallery marquee + lightbox, and
      click-to-play Vimeo videos work.
- [ ] Countdown shows the correct state for the new `DEADLINE`.
- [ ] Mobile (320–430 px) has no horizontal scroll; mobile menu and sticky "Book" bar work.

**NeetoCal + Razorpay**
- [ ] `https://<workspace>.neetocal.com` intro page shows real content and the ₹99 call.
- [ ] `https://<workspace>.neetocal.com/international-doctorate` (or the custom-domain URL) shows 30 minutes, ₹99, Razorpay checkout.
- [ ] Razorpay dashboard shows the NeetoCal website as **Approved**.
- [ ] Test ₹99 payment succeeds → booking marked paid → confirmation email + calendar invite
      + Google Meet link received.
- [ ] Test payment refunded.
- [ ] UPI manual fallback (if enabled) shows QR + transaction-ID field.

**Meta Pixel**
- [ ] Pixel Helper shows `PageView` on landing and `InitiateCheckout` on CTA click.
- [ ] On NeetoCal: `ViewContent`, `AddToCart`, `InitiateCheckout`, `AddPaymentInfo`,
      `Purchase`, `Schedule` appear in Test Events.
- [ ] No duplicate pixel IDs from the old setup remain in `index.html` / `app.js`.

**Optional custom domains**
- [ ] Cloudflare Pages custom domain status **Active**.
- [ ] NeetoCal custom domain validated; SSL active; added to Razorpay's approved websites.
- [ ] Landing page canonical/OG URLs updated to the custom domain.

---

## 10. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Razorpay checkout: "Payment blocked as website does not match registered website(s)" | The NeetoCal address isn't added in Razorpay, or isn't **Approved** yet. Add the exact `https://<workspace>.neetocal.com` (and custom domain) under Account & Settings → Business website detail; wait 24–48 h for Approved. |
| Razorpay rejects the website as "under development" | The NeetoCal intro page still shows sample text or no priced service. Complete Section 5.4 (select the paid link, replace sample text, Publish), then resubmit. |
| Razorpay account stuck / queries | Check Dashboard notifications and email; complete pending KYC/bank verification. Live payments need an activated account. |
| NeetoCal doesn't show Razorpay as a payment option | Razorpay isn't connected (Admin → Payment integrations → Razorpay → Connect Razorpay) or the toggle/price isn't saved on the `hdp` link (Settings → Accept payments). |
| Booking link 404 | Wrong workspace subdomain or slug. Copy the exact URL from the scheduling link's **Share** tab. |
| `pages.dev` shows 404 | `index.html` was uploaded inside a parent folder. Re-upload the **contents** of `hdp-landing` so `index.html` is at the root. |
| Old landing page still shows | Wrong Pages project, or browser cache. Hard refresh `Ctrl+F5`; check the deployment URL in Cloudflare. |
| Custom domain shows "Not secure" / doesn't resolve | Wait for SSL/DNS propagation (up to 24–48 h). For NeetoCal, the CNAME must be **DNS only** (proxy off). For Pages, add the domain in Pages first, then the DNS record. |
| `_headers` has no effect | Only Cloudflare Pages/Netlify honour it. On other hosts the page still works, just without those headers. |
| Pixel shows `PageView` but no `InitiateCheckout` | Ad-blocker blocking `connect.facebook.net`, or wrong pixel ID. Test in incognito without blockers with Pixel Helper. |
| No `Purchase` / `Schedule` events | Pixel not connected in NeetoCal, or "Send booking events to Meta" is off. Check Admin → Other Integrations → Meta Pixel. |
| Countdown says "closed" | `CONFIG.DEADLINE` is in the past or has the wrong offset. Use `YYYY-MM-DDTHH:MM:SS+05:30`. |
| Cohort still says "July 2027" (or an old month) | Update `CONFIG.COHORT` / `LAST_DAY` in `assets/js/app.js`; the sample calendar follows `COHORT` automatically. Update the fallback `data-cohort` copy in `index.html` too. |
| Videos don't play | Vimeo/`player.vimeo.com` blocked by network/ad-blocker; videos load only after clicking play. |
| Mobile menu doesn't open | `assets/js/app.js` missing from the upload — check DevTools → Network. |

---

## 11. Zero-cost guardrails

- Don't pay for a page builder, static host, CDN, SSL certificate, form tool, or analytics
  tool — everything here is free.
- NeetoCal's free plan is genuinely enough (payments, custom domain, Meta Pixel, reminders).
  Only upgrade to Pro if you specifically want the "Made with NeetoCal" badge removed.
- Keep payments on NeetoCal + Razorpay (or manual UPI). Don't embed Razorpay/NeetoCal
  checkout in the landing page — it adds compliance work and the Razorpay domain-verification
  problem.
- The only unavoidable per-use cost is Razorpay's ~2% + GST on successful payments. On a
  ₹99 call that's about ₹2.34. If you want literally zero fees, use NeetoCal's manual UPI
  option and accept the manual verification step.
- A custom domain is the only optional paid item; `*.pages.dev` and `*.neetocal.com` are
  free forever.
