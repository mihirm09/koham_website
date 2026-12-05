#!/usr/bin/env node
// Automated checks against the built site in dist/ (requirements Section 15).
//
//   node scripts/verify.mjs            structural checks (run after every build)
//   node scripts/verify.mjs --release  also fails while any owner placeholder remains
//
// Manual checks in Section 15 (mail apps, screen reader, owner sign-off) still apply.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { journeys } from '../src/lib/email.ts';
import { INDEXABLE } from '../src/lib/deploy.mjs';

const RELEASE = process.argv.includes('--release');
const DIST = new URL('../dist/', import.meta.url).pathname;
const failures = [];
const passes = [];
const check = (ok, label, detail = '') => (ok ? passes : failures).push(detail ? `${label}: ${detail}` : label);

if (!existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

const files = walk(DIST);
const pages = files
  .filter((f) => f.endsWith('.html') && !relative(DIST, f).startsWith('admin'))
  .map((f) => ({ path: '/' + relative(DIST, f).replace(/index\.html$/, ''), html: readFileSync(f, 'utf8') }));
const page = (p) => pages.find((x) => x.path === p);
const text = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// 1. Required pages (Section 7) plus 404.
const required = ['/', '/about/', '/meet-the-counsellor/', '/therapeutic-approach/', '/services/', '/fees/', '/faq/', '/blog/', '/begin-a-conversation/', '/help-now/', '/privacy-policy/', '/terms/', '/404.html'];
for (const r of required) check(!!page(r), 'Page exists', r);

// 2. Site-wide elements on every page (Section 8.11).
for (const p of pages) {
  check(p.html.includes('href="/begin-a-conversation/"') && p.html.includes('Begin a Conversation'), 'Header contact button', p.path);
  check(/This is not an emergency service/.test(p.html) && p.html.includes('href="/help-now/"'), 'Footer crisis line', p.path);
}

// 2b. Brand assets (provisional logo): sized images, correct alt text, icons present.
for (const p of pages) {
  check(/<a class="brand"[^>]*aria-label="[^"]+"[^>]*>\s*<img[^>]+src="\/brand\/koham-lockup-header\.svg"[^>]+width="\d+"[^>]+height="\d+"[^>]+alt=""/.test(p.html), 'Header logo is sized and labelled by its link', p.path);
  check(/<img[^>]+src="\/brand\/koham-lockup\.svg"[^>]+alt="[^"]+"/.test(p.html), 'Footer logo has alt text', p.path);
  const og = p.html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  check(!!og && /^https?:\/\//.test(og), 'Social image has an absolute URL', p.path);
}
for (const f of ['favicon.svg', 'apple-touch-icon.png', 'brand/koham-icon-32.png', 'brand/koham-og.png', 'brand/koham-lockup.svg', 'brand/koham-lockup-header.svg']) {
  check(existsSync(join(DIST, f)), 'Brand file published', f);
}

// 3. Prohibited features (Sections 9.1, 11.6).
const banned = [
  [/<form\b/i, 'form'],
  [/<iframe\b/i, 'iframe'],
  [/wa\.me|whatsapp/i, 'WhatsApp'],
  [/calendly|acuityscheduling|setmore|youcanbook|simplybook|zcal|cal\.com/i, 'scheduling tool'],
  [/sms:/i, 'SMS link'],
  [/googletagmanager|google-analytics|gtag\(|facebook\.net|fbq\(|connect\.facebook|hotjar|clarity\.ms|doubleclick|fullstory|mouseflow|tiktok|linkedin\.com\/px/i, 'tracking or advertising tag'],
  [/fonts\.googleapis|fonts\.gstatic/i, 'third-party fonts'],
  // The only permitted third-party script is the cookieless Cloudflare Web Analytics beacon.
  [/<script[^>]+src="https?:(?!\/\/static\.cloudflareinsights\.com\/beacon\.min\.js")/i, 'third-party script other than Cloudflare Web Analytics'],
];
for (const p of pages) {
  for (const [re, name] of banned) check(!re.test(p.html), `No ${name}`, p.path);
  // Phone links only on the help page, and only for independent helplines (9.1, 9.7).
  if (p.path !== '/help-now/') check(!/href="tel:/i.test(p.html), 'No phone links outside the help page', p.path);
}

// 4. One email address everywhere (Section 15, "Single address").
const addresses = new Set();
for (const p of pages) {
  for (const m of p.html.matchAll(/mailto:([^?"]+)/g)) addresses.add(decodeURIComponent(m[1]).toLowerCase());
  for (const m of text(p.html).matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)) addresses.add(m[0].toLowerCase());
}
check(addresses.size === 1, 'Single email address across the site', [...addresses].join(', ') || 'none found');

// 5. Email journeys (Sections 9.2 to 9.4).
const contact = page('/begin-a-conversation/');
if (contact) {
  const links = [...contact.html.matchAll(/href="(mailto:[^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
  for (const j of journeys) {
    const link = links.find((l) => new URL(l).searchParams.get('subject') === j.subject);
    check(!!link, 'Contact button with subject', j.subject);
    if (!link) continue;
    const body = new URL(link).searchParams.get('body') ?? '';
    check(body === j.body.replace(/\n/g, '\r\n'), 'Template body intact and CRLF-encoded', j.subject);
    check(!/[\n\r ]/.test(link), 'mailto link fully URL-encoded', j.subject);
    check(contact.html.includes(`>${j.button}</a>`), 'Button label', j.button);
  }
  const notices = (contact.html.match(/Email may not be a fully secure channel/g) || []).length;
  check(notices >= journeys.length, 'Safety notice beside each email action', `${notices} notices for ${journeys.length} journeys`);
  check((contact.html.match(/data-copy=/g) || []).length === journeys.length * 2, 'Copy address and copy message buttons for each journey');
  check(/An appointment exists only once that reply confirms it/.test(contact.html), 'States that only the counsellor\'s reply confirms an appointment');
  check(/check your spam/i.test(text(contact.html)), '"If you do not hear back" guidance');
  // Section 12 items 4 and 6, linked from the contact page (review finding 17).
  const privacy = page('/privacy-policy/');
  for (const anchor of ['how-email-correspondence-is-handled', 'confidentiality-and-its-limits']) {
    check(
      contact.html.includes(`href="/privacy-policy/#${anchor}"`) && !!privacy?.html.includes(`id="${anchor}"`),
      'Contact page links to Privacy Policy section',
      anchor,
    );
  }
}

// 6. Help page lists numbers and a verification date line.
const help = page('/help-now/');
if (help) {
  check(/href="tel:\d+/.test(help.html), 'Help page has tap-to-call numbers');
  check(/independent/i.test(text(help.html)), 'Help page says services are independent of Koham');
  check(/Numbers last verified/.test(help.html), 'Help page shows a "last verified" line');
}

// 6b. Analytics (11.6): cookieless beacon only, never on the help page, allowed by the CSP.
const BEACON = 'static.cloudflareinsights.com/beacon.min.js';
if (help) check(!help.html.includes('cloudflareinsights'), 'Help page is never tracked');
if (pages.some((p) => p.html.includes(BEACON))) {
  const headers = existsSync(join(DIST, '_headers')) ? readFileSync(join(DIST, '_headers'), 'utf8') : '';
  check(/script-src[^;\n]*https:\/\/static\.cloudflareinsights\.com/.test(headers) && /connect-src[^;\n]*https:\/\/cloudflareinsights\.com/.test(headers), 'CSP allows the analytics beacon');
}

// 7. Client Feedback hidden unless consented feedback exists (Section 8.9).
const fbFiles = existsSync(new URL('../src/content/feedback', import.meta.url))
  ? readdirSync(new URL('../src/content/feedback', import.meta.url)).filter((f) => f.endsWith('.md'))
  : [];
const fbConsented = fbFiles.some((f) => /consentConfirmed:\s*true/.test(readFileSync(new URL(`../src/content/feedback/${f}`, import.meta.url), 'utf8')));
check(!!page('/client-feedback/') === fbConsented, 'Client Feedback page present only with consented feedback');
for (const p of pages) if (!fbConsented) check(!p.html.includes('/client-feedback/'), 'No Client Feedback link while none is approved', p.path);

// 8. SEO basics (Section 11.5).
check(files.some((f) => f.endsWith('sitemap-index.xml')), 'XML sitemap generated');
check(existsSync(join(DIST, 'robots.txt')), 'robots.txt generated');
const titles = new Map();
for (const p of pages) {
  const t = p.html.match(/<title>([^<]*)<\/title>/)?.[1];
  check(!!t && /<meta name="description" content="[^"]+"/.test(p.html), 'Title and meta description', p.path);
  if (t && p.path !== '/404.html') titles.set(t, (titles.get(t) || 0) + 1);
}
check([...titles.values()].every((n) => n === 1), 'Page titles are unique');
check(/"@type":"ProfessionalService"/.test(page('/')?.html ?? ''), 'Structured data uses ProfessionalService');
check(!pages.some((p) => /"@type":"(MedicalBusiness|Physician|MedicalClinic)"/.test(p.html)), 'No clinical schema types');

// 8b. Search visibility: nothing is indexable until launch (src/lib/deploy.mjs).
const robots = existsSync(join(DIST, 'robots.txt')) ? readFileSync(join(DIST, 'robots.txt'), 'utf8') : '';
if (INDEXABLE) {
  check(!/Disallow: \/\s*$/m.test(robots), 'robots.txt allows crawling after launch');
  for (const p of pages.filter((p) => p.path !== '/404.html' && !p.html.includes('Draft (not published)'))) {
    check(!/<meta name="robots" content="noindex/.test(p.html), 'Page indexable after launch', p.path);
  }
} else {
  check(/^Disallow: \/\s*$/m.test(robots), 'robots.txt blocks crawlers before launch');
  for (const p of pages) check(/<meta name="robots" content="noindex/.test(p.html), 'Page is noindex before launch', p.path);
}

// 9. Blog: every article carries the "does not replace counselling" note (Section 8.8).
for (const p of pages.filter((p) => /^\/blog\/[^/]+\/$/.test(p.path))) {
  check(/does not replace individual counselling/.test(p.html), 'Article disclaimer', p.path);
}

// 10. Release only: no owner placeholders left anywhere (Sections 8.6, 13, 18).
if (RELEASE) {
  for (const p of pages) {
    const t = text(p.html);
    const todos = (t.match(/\[TO CONFIRM[^\]]*\]/g) || []).length;
    check(todos === 0, 'No [TO CONFIRM] placeholders', `${p.path}${todos ? ` (${todos})` : ''}`);
    check(!/example\.(com|org)/.test(p.html), 'No example.com placeholders', p.path);
  }
}

// Report
const byLabel = (list) => [...new Set(list.map((l) => l.split(':')[0]))];
console.log(`\nKoham site verification${RELEASE ? ' (release)' : ''}: ${pages.length} pages`);
console.log(`  ${passes.length} checks passed (${byLabel(passes).length} kinds)`);
if (failures.length) {
  console.log(`  ${failures.length} checks FAILED:\n`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  if (!RELEASE) console.log('');
  process.exit(1);
}
console.log(RELEASE ? '  Release checks passed.\n' : '  All structural checks passed. Run `npm run verify:release` to also check for placeholders.\n');
