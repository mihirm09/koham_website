# Kohum Emotional Wellbeing: website

Static site built with [Astro](https://astro.build) 7, with [Decap CMS](https://decapcms.org) at `/admin/` for the practice owner. It implements *Website Requirements v3.2* (see `requirements/`). The review notes are in `requirements/review-v3.1.md`.

**Deployment:** Cloudflare Pages. See [docs/deploy-cloudflare.md](docs/deploy-cloudflare.md). Every build is hidden from search engines until `KOHUM_LAUNCHED=true` is set at launch, and that launched build also runs the release gate.

## Status: base build, awaiting owner content

Every page in the Section 7 sitemap exists and works. Anything the practice owner must supply or approve is shown as a highlighted **`[TO CONFIRM: …]`** marker, and pages awaiting sign-off carry a draft banner. The release build refuses to pass while any marker or the placeholder `example.com` address remains:

```sh
npm run build:release   # fails until all owner content is in place
```

## Running it

Requires Node 22.23+ (`.nvmrc` pins Node 26 LTS, which Cloudflare also uses).

```sh
npm install
npm run dev             # http://localhost:4321
npm run build           # build to dist/ and run the structural checks
npm run preview         # serve dist/
```

### Editing content locally with the CMS

```sh
npm run dev             # terminal 1
npm run cms             # terminal 2: local Decap backend, no GitHub needed
# open http://localhost:4321/admin/
```

In production the CMS uses the GitHub backend with the **editorial workflow** (Draft → In review → Ready → Publish), so nothing goes live before the owner publishes it (requirement 11.1). Set `backend.repo` and `site_url` in `public/admin/config.yml` once the repository and domain exist. GitHub OAuth for the CMS depends on the host chosen (Appendix C, item 14).

## Where things live

| What | File(s) | Edited in CMS |
|---|---|---|
| Practice name, tagline, **official email**, response time | `src/content/data/site.json` | Site settings |
| Home page copy | `src/content/data/home.json` | Site settings |
| Fees, payment, cancellation, how sessions work | `src/content/data/fees.json` | Site settings |
| Crisis helplines and "last verified" date | `src/content/data/helplines.json` | Site settings |
| FAQ | `src/content/data/faq.json` | Site settings |
| About, Counsellor, Approach, Privacy, Terms, Help intro | `src/content/pages/*.md` | Pages |
| Services | `src/content/services/*.md` | Services |
| Blog articles | `src/content/blog/*.md` | Blog articles |
| Client feedback | `src/content/feedback/*.md` | Client feedback |
| Email templates (fixed by Section 9.2) | `src/lib/email.ts` | No, deliberately |

## How the requirements are enforced

`scripts/verify.mjs` runs after every build and checks the built HTML against the automatable rows of Section 15:

- all 13 pages plus the 404 page exist
- every page has the header Begin a Conversation button and the footer crisis line
- both mailto links have the right subjects and the exact template bodies, CRLF-encoded
- one email address is used site-wide
- the 9.6 safety notice sits beside each email action
- copy buttons, the "what happens next" text and the spam guidance are present
- no forms, iframes, WhatsApp, SMS, schedulers, trackers or third-party scripts or fonts
- phone links appear only on the help page
- the Client Feedback page exists only when consented feedback does
- unique titles and descriptions, a sitemap, robots.txt, and `ProfessionalService` structured data
- the article disclaimer appears on every post

`--release` adds the placeholder checks.

Manual checks from Section 15 still apply: mail apps (9.4), a screen reader, a device and browser record, Lighthouse, a backup restore, and owner sign-off.

### Design decisions taken from the review

- Palette tokens from Section 4.6 are in `src/styles/global.css`. Text never sits on Sage. Links are always underlined. Focus rings are Forest Green. Text panels use a sage tint at 7.85:1.
- Fonts (Lora and Lato) are self-hosted via Fontsource. Nothing is requested from Google.
- **Analytics:** cookieless Cloudflare Web Analytics, so no cookie banner is needed. It loads only once `cloudflareAnalyticsToken` is set in Site settings, and never on the If You Need Help Now page. Use the **manual JS snippet** token from the Cloudflare dashboard, and do *not* turn on automatic injection for the Pages project, because that would also track the help page. Limitation: it counts page views, referrers and Core Web Vitals, not clicks on the email buttons (11.6).
- **Hosting is Cloudflare Pages.** `public/_headers` sets HSTS, a strict CSP (no inline scripts or styles; the analytics beacon is the only third-party script allowed), `no-referrer` and a locked-down Permissions-Policy. The `/admin/*` rule detaches the site-wide CSP with `! Content-Security-Policy` before setting its own, because Cloudflare joins duplicate headers.
- Copy buttons stay hidden without JavaScript and announce "Copied" to screen readers.
- Helpline numbers are tap-to-call. This is the only place `tel:` links appear.
- Copy uses neutral voice ("the counsellor") until Appendix C item 2 (I or we) is settled.
- "How sessions work" (Section 10) lives on the Fees page. Confidentiality and email handling are sections of the Privacy Policy.

## Before launch (owner)

Supply the Section 17 items. In particular: the official email address, credentials, services, fees, the verified helplines, the legal text and a photograph. Then run `npm run build:release` until it passes.

## Logo (provisional)

The site uses a **provisional** logo for testing: the avagraha-path mark with the bilingual wordmark from `requirements/logos/1-bilingual-*`. The final direction is still the counsellor's decision (Section 17, item 15).

`node scripts/brand/build-logo.mjs` regenerates every logo file:

- `public/brand/`: mark, icon, header lockup, full and reversed lockups, and PNGs for the 32px favicon, the 512px icon and the 1200×630 social image
- `public/favicon.svg` and `public/apple-touch-icon.png`
- `src/lib/brand.json` and `src/styles/brand.generated.css`, which hold the sizes the header and footer use

The generator reads the outlined wordmark from `requirements/logos/`. To change the logo, edit the script or swap the source and re-run it. Every text colour in the logo passes 4.5:1 on its background. The reversed version uses #C9D6CB and #E3B6A4 on Forest, because Sage and Terracotta fall below that there.
