import type { APIRoute } from 'astro';
import { INDEXABLE } from '../lib/deploy.mjs';

// Before launch, and on every branch preview, ask crawlers to stay away entirely.
export const GET: APIRoute = ({ site }) =>
  new Response(
    INDEXABLE
      ? `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`
      : `User-agent: *\nDisallow: /\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
