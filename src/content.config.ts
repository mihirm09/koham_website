import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Long-form pages the owner edits in the CMS (About, Meet the Counsellor,
// Therapeutic Approach, legal pages, help page intro).
const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    approved: z.boolean().default(false),
  }),
});

// Section 8.5: each confirmed service. Fees live only on the Fees page.
const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(100),
    audience: z.string(),
    involves: z.string(),
    duration: z.string(),
    delivery: z.string(),
    confirmed: z.boolean().default(false),
  }),
});

// Section 8.8: articles. Comments are not supported anywhere.
const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    reviewedOn: z.coerce.date().optional(),
    draft: z.boolean().default(false),
  }),
});

// Section 8.9: only genuine feedback with explicit, informed consent.
// The Client Feedback page and its footer link exist only while at least
// one entry here has consentConfirmed: true.
const feedback = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/feedback' }),
  schema: z.object({
    attribution: z.string().default('A client'),
    consentConfirmed: z.boolean().default(false),
    order: z.number().default(100),
  }),
});

export const collections = { pages, services, blog, feedback };
