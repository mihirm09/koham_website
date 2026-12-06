# Deploying to Cloudflare Pages

This guide takes you from no Cloudflare account to a working deployment in about 10 minutes. Everything in the repository is already configured. These steps are the clicks only you can do.

Until launch, every deployment is **hidden from search engines**: each page carries `noindex` and `robots.txt` blocks all crawlers. Placeholders such as `[TO CONFIRM]` are visible to anyone who has the link, so share preview links only with people involved in the project.

**Domain:** `kohum.org`. It is registered at GoDaddy, and GoDaddy stays the registrar. Cloudflare runs its DNS and hosts the site.

## 0. Secure the domain at GoDaddy (counsellor, about 5 minutes)

The practice owner keeps ownership of the domain (requirement 13.2). In the GoDaddy account:

1. **Account Settings → Login & PIN → Two-step verification:** turn it on.
2. **My Products → kohum.org → Domain Settings:**
   - **Auto-renew:** on. If the domain lapses, the website and the practice email both stop working.
   - **Domain lock (transfer lock):** on.
   - **Privacy protection:** on.
3. Decline GoDaddy's hosting, website-builder and email add-ons. Cloudflare covers hosting, and email is a separate decision (Appendix C, item 7).

## 1. Create the Cloudflare account

1. Sign up at https://dash.cloudflare.com/sign-up with the **practice's** email address, so the practice owns the account. The free plan is enough.
2. Turn on two-step sign-in under **My Profile → Authentication** (requirement 11.3).
3. To give the developer access: **Manage Account → Members → Invite**. Give them a role scoped to Pages and DNS rather than making them the owner.

## 1b. Move kohum.org's DNS to Cloudflare (about 10 minutes, plus propagation)

This lets Cloudflare serve the bare domain `kohum.org`, not only `www`, and puts every DNS record in one place, including the email records later.

1. In Cloudflare: **Add a domain** → `kohum.org` → choose the **Free** plan.
2. Cloudflare scans and imports the existing DNS records. **Check the list before continuing.** If GoDaddy has set up any email on the domain, there will be `MX` records. Keep them unless you know they are unused.
3. Cloudflare shows **two nameservers** (for example `xxx.ns.cloudflare.com`). Copy them.
4. In GoDaddy: **My Products → kohum.org → DNS → Nameservers → Change → "I'll use my own nameservers"**. Paste the two Cloudflare nameservers and save.
5. Wait for Cloudflare's email saying the domain is **Active**. This usually takes under an hour, but can take up to 24 hours.

Nothing visible changes for visitors yet. The site is only attached to `kohum.org` at launch (step 7).

## 2. Connect the repository

1. In the dashboard, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Authorise GitHub. When asked, give Cloudflare access to **only the `koham_website` repository**, not all repositories.
3. Choose `mihirm09/koham_website` and click **Begin setup**.

## 3. Build settings

| Setting | Value |
|---|---|
| Project name | `kohum` (this sets the address `kohum.pages.dev`, if available) |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build:cloudflare` |
| Build output directory | `dist` |
| Root directory | *(leave empty)* |

Leave **Environment variables** empty for now. The Node version comes from `.nvmrc` (26). If a build ever reports the wrong Node version, add `NODE_VERSION` = `26`.

Click **Save and Deploy**. The first build takes 1 to 2 minutes. The log starts with a line like:

```
Kohum build: branch=main preview=false launched=false indexable=false site=https://example.com
```

## 4. Preview deployments (for CMS drafts)

Under **Settings → Builds → Branch control**:

- Production branch: `main`
- Preview branches: **All non-production branches**

Each draft saved in the CMS lives on its own branch, so this gives the owner a preview link for every change before it is published (requirement 11.1).

**Recommended:** keep previews private. Under **Settings → General → Access policy**, enable the policy for preview deployments and allow only the owner's and the developer's email addresses. This uses Cloudflare Access, which is free for up to 50 people.

## 5. Check it worked

Open `https://kohum.pages.dev`, or whatever name you chose. Then run:

```sh
curl -sI https://kohum.pages.dev/ | grep -iE 'content-security-policy|strict-transport|referrer-policy'
curl -s https://kohum.pages.dev/robots.txt        # should say: Disallow: /
```

Send the `*.pages.dev` address to the developer. It unblocks the next steps: CMS login, analytics and testing on real devices.

## 6. Analytics (once deployed)

1. **Web Analytics → Add a site**, enter the site address and choose the **manual JS snippet** option.
2. Copy the `token` value from the snippet.
3. Put it in `cloudflareAnalyticsToken` in `src/content/data/site.json`, or in **Site settings** in the CMS once its login is set up, and publish.

Do **not** turn on automatic injection for the Pages project. It would also track the If You Need Help Now page, which the site deliberately leaves out.

## 6b. Private review link for the counsellor

Don't attach `kohum.org` before launch: it would put a site full of placeholders on the real address. For review, use a private link instead.

1. *(Optional, nicer address)* In the Pages project: **Custom domains → Set up a custom domain** → `review.kohum.org`. Cloudflare adds the DNS record automatically because it now manages the domain.
2. In **Zero Trust → Access → Applications → Add an application → Self-hosted**:
   - Application domain: `review.kohum.org` (or the `kohum.pages.dev` address)
   - Policy: **Allow**, Include → **Emails** → the counsellor's email and the developer's email
   - Login method: **One-time PIN** (a code is emailed to them, so no account is needed)
3. Send the counsellor the link. They enter their email, receive a code, and see the current build. Every push to `main` updates it automatically.

Every page carries "draft" banners and highlighted `[TO CONFIRM]` markers, which shows the counsellor exactly what still needs their input or approval.

## 7. Connect kohum.org (at launch)

1. In the Pages project: **Custom domains → Set up a custom domain** → `kohum.org`, then add `www.kohum.org` too.
2. Redirect `www` to the bare domain: **Rules → Redirect Rules → Create rule**. Use "Redirect from WWW to root", which preserves the path and query string, and set it to a 301.
3. Under **Settings → Environment variables → Production**, add `SITE_URL` = `https://kohum.org`.
4. Redeploy. Canonical links, the sitemap and the social image now use `kohum.org`.
5. If you used `review.kohum.org`, you can remove it or keep it behind Access for future reviews.

## 8. Launch

Launch only when `npm run build:release` passes locally, which means all owner content is in and no placeholders remain.

1. Under **Settings → Environment variables → Production**, add `KOHUM_LAUNCHED` = `true`. Add it to Production only, never to Preview. `SITE_URL` must already be `https://kohum.org` (step 7).
2. Redeploy `main`. The build now runs the release gate and **fails** if any placeholder remains, so an incomplete site can't be launched by accident.
3. Check that `robots.txt` now allows crawling and lists the sitemap.

Previews stay `noindex` after launch.

## How it works

`src/lib/deploy.mjs` reads `CF_PAGES_BRANCH`, `CF_PAGES_URL`, `SITE_URL` and `KOHUM_LAUNCHED` at build time and decides:

- whether the build is a preview
- whether the site is indexable
- which URL to use for canonical links

`scripts/cloudflare-build.mjs` runs the build and the checks. `scripts/verify.mjs` fails the build if search visibility doesn't match the launch state.
