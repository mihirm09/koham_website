# Deploying to Cloudflare Pages

This guide takes you from no Cloudflare account to a working deployment in about 10 minutes. Everything in the repository is already configured. These steps are the clicks only you can do.

Until launch, every deployment is **hidden from search engines**: each page carries `noindex` and `robots.txt` blocks all crawlers. Placeholders such as `[TO CONFIRM]` are visible to anyone who has the link, so share preview links only with people involved in the project.

## 1. Create the account

1. Sign up at https://dash.cloudflare.com/sign-up with the practice's email address. The free plan is enough.
2. Turn on two-step sign-in under **My Profile → Authentication** (requirement 11.3).

## 2. Connect the repository

1. In the dashboard, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Authorise GitHub. When asked, give Cloudflare access to **only the `koham_website` repository**, not all repositories.
3. Choose `mihirm09/koham_website` and click **Begin setup**.

## 3. Build settings

| Setting | Value |
|---|---|
| Project name | `koham` (this sets the address `koham.pages.dev`, if available) |
| Production branch | `main` |
| Framework preset | None |
| Build command | `npm run build:cloudflare` |
| Build output directory | `dist` |
| Root directory | *(leave empty)* |

Leave **Environment variables** empty for now. The Node version comes from `.nvmrc` (26). If a build ever reports the wrong Node version, add `NODE_VERSION` = `26`.

Click **Save and Deploy**. The first build takes 1 to 2 minutes. The log starts with a line like:

```
Koham build: branch=main preview=false launched=false indexable=false site=https://example.com
```

## 4. Preview deployments (for CMS drafts)

Under **Settings → Builds → Branch control**:

- Production branch: `main`
- Preview branches: **All non-production branches**

Each draft saved in the CMS lives on its own branch, so this gives the owner a preview link for every change before it is published (requirement 11.1).

**Recommended:** keep previews private. Under **Settings → General → Access policy**, enable the policy for preview deployments and allow only the owner's and the developer's email addresses. This uses Cloudflare Access, which is free for up to 50 people.

## 5. Check it worked

Open `https://koham.pages.dev`, or whatever name you chose. Then run:

```sh
curl -sI https://koham.pages.dev/ | grep -iE 'content-security-policy|strict-transport|referrer-policy'
curl -s https://koham.pages.dev/robots.txt        # should say: Disallow: /
```

Send the `*.pages.dev` address to the developer. It unblocks the next steps: CMS login, analytics and testing on real devices.

## 6. Analytics (once deployed)

1. **Web Analytics → Add a site**, enter the site address and choose the **manual JS snippet** option.
2. Copy the `token` value from the snippet.
3. Put it in `cloudflareAnalyticsToken` in `src/content/data/site.json`, or in **Site settings** in the CMS once its login is set up, and publish.

Do **not** turn on automatic injection for the Pages project. It would also track the If You Need Help Now page, which the site deliberately leaves out.

## 7. Custom domain (when the domain is ready)

1. **Custom domains → Set up a custom domain**, enter the practice domain and follow the DNS prompts.
2. Under **Settings → Environment variables → Production**, add `SITE_URL` = `https://<the domain>`.
3. Redeploy. Canonical links and the sitemap now use the real domain.

## 8. Launch

Launch only when `npm run build:release` passes locally, which means all owner content is in and no placeholders remain.

1. Under **Settings → Environment variables → Production**, add `KOHAM_LAUNCHED` = `true`. Add it to Production only, never to Preview.
2. Redeploy `main`. The build now runs the release gate and **fails** if any placeholder remains, so an incomplete site can't be launched by accident.
3. Check that `robots.txt` now allows crawling and lists the sitemap.

Previews stay `noindex` after launch.

## How it works

`src/lib/deploy.mjs` reads `CF_PAGES_BRANCH`, `CF_PAGES_URL`, `SITE_URL` and `KOHAM_LAUNCHED` at build time and decides:

- whether the build is a preview
- whether the site is indexable
- which URL to use for canonical links

`scripts/cloudflare-build.mjs` runs the build and the checks. `scripts/verify.mjs` fails the build if search visibility doesn't match the launch state.
