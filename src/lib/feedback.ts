import { getCollection } from 'astro:content';

// Having no feedback is the expected state at launch (Section 8.9), so skip the
// collection lookup entirely when the folder holds no entries. This avoids an
// "empty collection" warning on every page build.
const hasEntries = Object.keys(import.meta.glob('../content/feedback/*.md')).length > 0;

/** Only feedback with confirmed consent is ever published (Section 8.9). */
export async function getPublishedFeedback() {
  if (!hasEntries) return [];
  const all = await getCollection('feedback', ({ data }) => data.consentConfirmed);
  return all.sort((a, b) => a.data.order - b.data.order);
}
