// Site-wide settings edited by the owner through the CMS (src/content/data/*.json).
// Each file is validated at build time, so a malformed edit fails the build
// instead of publishing a broken page.
import { z } from 'astro/zod';
import siteRaw from '../content/data/site.json';
import homeRaw from '../content/data/home.json';
import feesRaw from '../content/data/fees.json';
import helplinesRaw from '../content/data/helplines.json';
import faqRaw from '../content/data/faq.json';

const site = z.object({
  practiceName: z.string(),
  tagline: z.string(),
  statement: z.string(),
  email: z.string().includes('@'),
  emailConfirmed: z.boolean(),
  responseTime: z.string(),
  /** Cloudflare Web Analytics site token. Empty means no analytics script at all. */
  cloudflareAnalyticsToken: z.string().default(''),
  description: z.string(),
});

const home = z.object({
  introHeading: z.string(),
  introText: z.string(),
  approachText: z.string(),
  approachConfirmed: z.boolean(),
  journeyPoints: z.array(z.string()),
  keyMessage: z.string(),
  counsellorIntro: z.string(),
  contactText: z.string(),
});

const fees = z.object({
  confirmed: z.boolean(),
  lastUpdated: z.string(),
  currencyNote: z.string(),
  sessions: z.array(
    z.object({
      name: z.string(),
      duration: z.string(),
      fee: z.string(),
      covers: z.string(),
    }),
  ),
  payment: z.string(),
  cancellation: z.string(),
  international: z.string(),
  howSessionsWork: z.object({
    platform: z.string(),
    joining: z.string(),
    timeZones: z.string(),
    whatYouNeed: z.string(),
    connectionDrops: z.string(),
  }),
});

const helplines = z.object({
  lastVerified: z.string(),
  outsideNote: z.string(),
  countries: z.array(
    z.object({
      country: z.string(),
      services: z.array(
        z.object({
          name: z.string(),
          number: z.string(),
          description: z.string(),
          verified: z.boolean(),
        }),
      ),
    }),
  ),
});

const faq = z.object({
  approved: z.boolean(),
  items: z.array(z.object({ question: z.string(), answer: z.string() })),
});

export const siteData = site.parse(siteRaw);
export const homeData = home.parse(homeRaw);
export const feesData = fees.parse(feesRaw);
export const helplineData = helplines.parse(helplinesRaw);
export const faqData = faq.parse(faqRaw);

/** Marker text for anything the practice owner has not yet supplied or approved.
 *  `npm run build:release` fails while any of these remain on the built site. */
export const TODO = 'TO CONFIRM';
export const todo = (what: string) => `[${TODO}: ${what}]`;
