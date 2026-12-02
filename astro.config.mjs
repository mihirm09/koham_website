// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { unified } from '@astrojs/markdown-remark';
import { rehypeTodo } from './src/lib/todo-markup.mjs';

// The production domain is still to be confirmed (requirements, Section 17).
// Set SITE_URL in the hosting environment once it is known.
const site = process.env.SITE_URL || 'https://example.com';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // Keep scripts and styles in files so the Content-Security-Policy
    // in public/_headers can stay strict (no 'unsafe-inline').
    inlineStylesheets: 'never',
  },
  markdown: {
    // Highlight [TO CONFIRM: ...] placeholders in Markdown content.
    processor: unified({ rehypePlugins: [rehypeTodo] }),
  },
  vite: {
    build: { assetsInlineLimit: 0 },
  },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/admin/'),
    }),
  ],
});
