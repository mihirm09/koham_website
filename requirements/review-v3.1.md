# Review of Website Requirements v3.1: proposed v3.2 redlines

Reviewed: Koham Emotional Wellbeing, Website Requirements, Version 3.1 revised draft (2 December 2026).
Review date: 2 December 2026.

All contrast ratios in Section 4.6 were recomputed with the WCAG 2.x relative-luminance formula and match the published figures. The new figures below come from the same calculation.

Each item gives the problem, then the proposed wording. Words to add are in **bold**. Words to remove are shown as ~~struck through~~.

Priority follows Appendix A: **High** = fix before the build starts, **Medium** = fix before launch, **Low** = polish.

## Decision record

Verdicts are from Rishi's review comments on the shared review page (5 December 2026). "Doc" means the fix belongs in the requirements document; Version 3.2 applies every accepted finding, including the site-side ones, to the requirement text. "Site" means it is built into the website repository.

| # | Finding | Decision | Where | Status |
|---|---|---|---|---|
| 1 | Text on Sage backgrounds | Accepted | Site | Done |
| 2 | Underlined links | Accepted | Site | Done |
| 3 | Focus indicator colour | Accepted | Site | Done |
| 4 | SPF, DKIM, DMARC, registrar 2FA | **Needs explanation.** Rishi asked Mihir to recommend. | Owner setup | Waiting on the email provider choice (Appendix C, item 7) |
| 5 | Crisis page launch minimum | Accepted | Site | Done. Numbers await owner verification. |
| 6 | Tap-to-call helplines | *Not yet reviewed* | Site | Built. Needs sign-off. |
| 7 | Self-hosted fonts | Accepted ("if not too much hassle") | Site | Done |
| 8 | Cookieless analytics | Accepted ("if not too much hassle") | Site | Done: Cloudflare Web Analytics, help page excluded. Needs the token from Cloudflare. Does not count email-button clicks. |
| 9 | Under-18 cross-reference | Accepted | Doc | Done in v3.2 (`requirements/Koham_Website_Requirements_v3.2.pdf`) |
| 10 | Appendix C #4 reference | Accepted | Doc | Done in v3.2 (`requirements/Koham_Website_Requirements_v3.2.pdf`) |
| 11 | Change log #26 reference | Accepted | Doc | Done in v3.2 (`requirements/Koham_Website_Requirements_v3.2.pdf`) |
| 12 | Change log #33 count | Accepted | Doc | Done in v3.2 (`requirements/Koham_Website_Requirements_v3.2.pdf`) |
| 13 | IYP wording rule | *Not yet reviewed* | Doc + Site | Hedged draft on the site. Needs counsellor wording. |
| 14 | Single owner checklist | Accepted | Doc | Done in v3.2 (`requirements/Koham_Website_Requirements_v3.2.pdf`) |
| 15 | Remove v3.0 references | Accepted | Doc | Done in v3.2 (`requirements/Koham_Website_Requirements_v3.2.pdf`) |
| 16 | "How sessions work" page | Accepted | Site | Done (Fees page) |
| 17 | Confidentiality and email handling | Accepted | Site | Done: Privacy Policy sections, linked from Begin a Conversation |
| 18 | 404 page | Accepted | Site | Done |
| 19 | Lab performance targets | *Not yet reviewed* | Doc | — |
| 20 | Missing acceptance rows | *Not yet reviewed* | Doc + Site | Most are automated in `scripts/verify.mjs` |
| 21 | Copy buttons and screen readers | *Not yet reviewed* | Site | Built |
| 22 | ProfessionalService structured data | *Not yet reviewed* | Site | Built |
| 23 | Pick one body font | *Not yet reviewed* | Doc + Site | Lato used |
| 24 | Name the Android mail apps | *Not yet reviewed* | Doc | — |
| 25 | Article review date | *Not yet reviewed* | Site | Built (optional field) |
| 26 | Legal text deadline | *Not yet reviewed* | Doc | — |
| 27 | Security for a non-WordPress CMS | *Not yet reviewed* | Site | Built (`public/_headers`) |

---

## A. High priority

### 1. Section 4.6: text on Sage backgrounds fails contrast
Sage is allowed as a background, but Forest Green on Sage is 4.04:1 and Deep Terracotta on Sage is 2.76:1. Body text needs 4.5:1.

> Sage Green | #9BAF9B | Backgrounds, dividers and illustration only. Never for text or for a button that carries text. **A Sage background carries no text. Panels that hold text use White, Warm Beige or a lighter sage tint that gives Forest Green at least 4.5:1.**

### 2. Section 4.6 / 11.7: links distinguishable from body text
Deep Terracotta links next to Forest Green body text are 1.47:1 apart. WCAG 1.4.1 needs 3:1 between them, or a cue that isn't colour.

> Add to 4.6, after the table: **Links inside body text are underlined. Colour alone never marks a link.**

### 3. Section 4.6 / 11.7: focus indicator colour
Sage (2.33:1 on white, 2.04:1 on beige) and Terracotta (2.75:1 and 2.40:1) fail the 3:1 rule for interface parts.

> Add to 11.7: **Keyboard focus indicators use Forest Green or Deep Terracotta and reach at least 3:1 against the background they sit on.**

### 4. Section 9.5: email authentication and domain safety
Email is the only channel. Without SPF, DKIM and DMARC, the counsellor's replies and the auto-replies tend to land in clients' spam folders.

> Add bullets to 9.5:
> - **Publish SPF, DKIM and DMARC records for the practice domain before launch, and test that a reply reaches Gmail and Outlook inboxes (not spam).**
> - **Switch on two-step sign-in and auto-renewal at the domain registrar. If the domain lapses, the website and the only contact channel both stop working.**

### 5. Section 9.7: launch minimum for the crisis page
9.7 needs helplines for every country served, but those countries are still undecided (Appendix C, item 3). As written, that blocks launch.

> **At launch the page lists, at minimum, India's emergency number (112) and Tele-MANAS (14416), both verified by the owner, plus a line for visitors outside India: "If you are outside India, call your local emergency number." Numbers for other countries are added as each country is confirmed.** The page shows **"Numbers last verified: [date]"**. The owner reviews every number at least twice a year **and updates that date each time**.

### 6. Section 9.1: tap-to-call for helplines
The text says helplines don't break the email-only rule, but it never says whether their numbers may be phone links.

> Add to the 9.1 helpline paragraph: **Helpline numbers on the If You Need Help Now page may be tap-to-call (tel:) links. No other page carries a telephone link.**

### 7. Section 11.6: no third-party font or embed loading
Loading Lora, Lato or DM Sans from Google's servers sends each visitor's IP address to Google.

> Add to 11.6: **Web fonts are hosted on the site's own server. No third-party embeds (video players, maps, social widgets) are loaded without the owner approving them as a privacy matter.**

### 8. Section 11.6: cookieless analytics, crisis page handling
"Ask for consent where the law requires it" leaves room for a cookie banner. A banner adds friction for someone in distress.

> Replace "Use privacy-conscious analytics" with: **Use cookieless, privacy-conscious analytics that set no cookies and store no personal data, so no consent banner is needed.** Add: **Visits to the If You Need Help Now page are either not tracked or counted only as a total, with no referrer or path detail.**

---

## B. Contradictions and wrong cross-references (Medium)

### 9. Sections 3 and 8.10: wrong item number for the under-18 decision
Both point to "Section 17, item 6". In Section 17, item 6 is client groups and jurisdictions. The under-18 decision is item 5, and Appendix C item 6.

> Section 3: "Whether the practice works with anyone under 18 is an owner decision (Section 17, item ~~6~~**5**; **Appendix C, item 6**)."
> Section 8.10: "Do you work with young people? (new, answer depends on Section 17, item ~~6~~**5**)"

### 10. Appendix C, item 4: wrong section reference
The item says it affects "9.1, 11.2". 11.2 is Responsive design. Social links would sit in the footer.

> Affects: 9.1, ~~11.2~~**8.11**

### 11. Appendix A, change 26: wrong section for the browser list
> Section: 11.4**, 11.2**. The browser list is in 11.2.

### 12. Appendix A, change 33: count mismatch
8.10 marks three topics as new, but the change log says four were added.

> Either "~~Four~~**Three** FAQ topics added", or mark "What happens after I send an email?" as (new) if it was also added.

### 13. Section 5.3: IYP list breaks the Section 5 wording rule
Section 5 requires "may", "can" or "some people find". 5.3 says IYP "supports" five things outright. "Symptom management" also implies clinical treatment, which Section 12 rules out.

> As described in the DPP Services Profile, ~~it supports~~ **some people find it can support**:
> - Inner alignment.
> - A broader understanding of identity.
> - A shift in one's relationship with the self.
> - Growth that ~~extends beyond symptom management~~ **goes beyond easing immediate difficulties** *(counsellor to confirm wording)*.
> - Movement towards authentic living.

### 14. Section 17 and Appendix C: two overlapping owner lists
21 items in one, 15 in the other, numbered differently. Change 11 fixed the same kind of drift for the email rule.

> Keep Section 17 as the single checklist. Turn Appendix C into a short list of the decisions that need discussion, each pointing to its Section 17 item number. Do not repeat an item's full wording in both places.

### 15. Sections 13.1 and 16: v3.0 references in the build text
Sections 1–18 are described as a clean document, yet these two sections argue with v3.0.

> 13.1: Remove "Version 3.0 bars the developer from adding claims yet expects every page to be built. This table settles it." Replace with: **"This table sets who supplies, drafts and approves each kind of content."**
> 16: Remove the first two sentences about Version 3.0. Their reasoning already sits in Appendix A, change 28.

---

## C. Content with no page assigned (Medium)

### 16. Section 10: no home on the sitemap
> Add to 10: **This information appears on the Fees and Pricing page under a "How sessions work" heading. The FAQ links to it.**

### 17. Section 12, items 4 and 6: no home on the sitemap
> Add to 12: **Confidentiality and its limits, and how email correspondence is handled, are sections of the Privacy Policy. The Begin a Conversation page links to both.**

### 18. Section 7: no 404 page
> Add under the sitemap table: **A "page not found" page carries the standard header and footer, including the crisis line, and links to Home and Begin a Conversation.**

---

## D. Testability: Section 15 and related (Medium)

### 19. Section 11.4 / 15: INP cannot be measured before launch
INP is a field metric. A new site has no real-user data, and Lighthouse does not report INP.

> 15, Performance row: **Before launch: a Lighthouse mobile run on the homepage and one blog page shows LCP ≤ 2.5 s, Total Blocking Time ≤ 200 ms and CLS ≤ 0.1. After launch: field INP is checked once enough real-user data exists.**

### 20. Section 15: missing acceptance rows

| Area | Criterion | How it is checked |
|---|---|---|
| **SEO** | Every page has a unique title and meta description. The XML sitemap and structured data are valid. | Crawl tool plus Google's Rich Results Test. |
| **Blog** | Every article carries the "does not replace counselling" note. Comments are off. | Page review. |
| **Client Feedback** | If no approved feedback exists, the page and its footer link are absent. | Page review. |
| **Age** | No page invites or implies work with under-18s until the owner decides. | Read all pages. |
| **Draft and preview** | The owner saves an unpublished change, previews it, and confirms it is not live. | Handover session. |
| **Crisis help page** | It lists owner-verified numbers and shows a "last verified" date. | Page review. |

### 21. Section 9.3: copy buttons and assistive technology
> Add: **A successful copy is announced to screen readers (for example, "Copied") and shown on screen. If scripts are off, the copy buttons are hidden, and the address and template stay visible as selectable text.**

### 22. Section 11.5: structured data type
> "Basic structured data describing the practice **using the schema.org type ProfessionalService. Do not use MedicalBusiness, Physician or other clinical types, which imply claims Section 12 forbids.**"

---

## E. Low priority

| # | Section | Proposed change |
|---|---|---|
| 23 | 4.6 | Pick one body font in Week 1, either Lato or DM Sans, rather than leaving both open. |
| 24 | 9.4 | Replace "the default Android mail app" with "**Gmail for Android and Samsung Email**". |
| 25 | 8.8 | Each article shows "**Reviewed by the counsellor on [date]**". |
| 26 | 16 | Legal pages may arrive as late as the end of Week 4 without holding up the build. All other owner content is still due by the end of Week 2. |
| 27 | 11.3 | Add: **"If a static or git-based CMS is chosen, the equivalent controls are security headers (HSTS, Content-Security-Policy) and two-step sign-in on the CMS and hosting accounts."** |
