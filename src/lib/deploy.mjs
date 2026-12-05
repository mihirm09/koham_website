// Deployment state, read from environment variables at build time.
//
// Cloudflare Pages sets CF_PAGES_BRANCH and CF_PAGES_URL on every build.
// The site stays hidden from search engines (noindex + robots.txt Disallow)
// until KOHAM_LAUNCHED=true is set for the production environment. Branch
// previews (including the CMS editorial-workflow drafts) are never indexable.

const env = process.env;

/** Set KOHAM_LAUNCHED=true on the production environment at launch. */
export const LAUNCHED = env.KOHAM_LAUNCHED === 'true';

const branch = env.CF_PAGES_BRANCH;
const productionBranch = env.KOHAM_PRODUCTION_BRANCH || 'main';

/** A Cloudflare branch preview, e.g. a CMS draft awaiting review. */
export const IS_PREVIEW = Boolean(branch) && branch !== productionBranch;

/** Only the launched production site may be indexed. */
export const INDEXABLE = LAUNCHED && !IS_PREVIEW;

/** Absolute site URL used for canonical links, the sitemap and social tags. */
export const SITE_URL =
  (IS_PREVIEW && env.CF_PAGES_URL) || env.SITE_URL || 'https://example.com';
