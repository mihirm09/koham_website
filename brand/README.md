# Kohum logo

> **Provisional.** The site uses the avagraha-path direction for testing. The final logo is the counsellor's decision (requirements Section 17, item 15; Appendix C, item 15).

## Where everything lives

| What | Where |
|---|---|
| **Final logo files** used by the site | `public/brand/kohum-*` |
| Favicon and Apple touch icon | `public/favicon.svg`, `public/apple-touch-icon.png` |
| **Source outlines** (this folder) | `brand/source/wordmark-parts.svg` |
| **Generator** that builds every file above | `scripts/brand/build-logo.mjs` |
| Sizes the header and footer use (generated) | `src/lib/brand.json`, `src/styles/brand.generated.css` |
| Original concept exploration (four directions) | `requirements/logos/` (kept locally, not in git) |

Don't edit the files in `public/brand/` by hand. Change the generator or the source, then regenerate:

```sh
node scripts/brand/build-logo.mjs
```

PNGs (the 32 px and 512 px icons, the 180 px Apple touch icon and the 1200×630 social image) need Google Chrome and macOS. Without them, only the SVGs are rebuilt.

## What the logo is made of

| Part | How it's made |
|---|---|
| **Mark**: the avagraha path | Drawn by the generator: a tapered stroke from the avagraha ऽ, with a long flat ground stroke, one switchback and an open top, and a point above |
| **"Kohum"** | Outlined by the generator from **Lora Medium** (the site's self-hosted heading font) via `opentype.js` |
| **कोऽहम्**, **"Who am I?"**, **"EMOTIONAL WELLBEING"** | Pre-outlined in `source/wordmark-parts.svg`. Set in Tiro Devanagari Sanskrit, Lora and Lato Bold respectively. |

All three fonts are under the SIL Open Font License, which permits use in a logo. Before the logo is final, have a native reader confirm that कोऽहम् renders correctly: the ो sign, the ऽ and the final halant ्.

**Spelling.** The practice is **Kohum** (domain kohum.org). Kohum and Koham are two romanisations of the same word, कोऽहम्, so the Devanagari is unchanged. The original concept artwork says "Koham". The generator was calibrated against it, so "Kohum" matches its size, baseline and letter-spacing exactly.

## Versions

| File | Use | Background |
|---|---|---|
| `kohum-lockup-header.svg` | Site header: mark + Kohum + कोऽहम्. "Emotional Wellbeing" is added as real text beneath. | White or beige |
| `kohum-lockup.svg` | Full lockup: footer, documents, print | White or beige |
| `kohum-lockup-reversed.svg` | Full lockup on dark | Forest `#344B40` |
| `kohum-mark.svg` | Mark only | White or beige |
| `kohum-icon.svg`, `kohum-icon-32.png`, `kohum-icon-512.png` | Favicon and app icon on a Forest tile | Built in |
| `kohum-og.png` | Social-sharing image, 1200×630 | Built in |

The header lockup leaves out "Who am I?" and "EMOTIONAL WELLBEING" because they would render at about 5 px at header size.

## Colour and contrast

Colours come from requirements Section 4.6. WCAG exempts logos from contrast rules, but every text colour here still passes 4.5:1:

| Element | Colour | Contrast |
|---|---|---|
| Kohum, mark stroke | Forest `#344B40` | 9.43:1 on white, 8.24:1 on beige |
| कोऽहम्, "Who am I?", dot | Deep Terracotta `#8A4F3C` | 6.43:1 on white, 5.62:1 on beige |
| EMOTIONAL WELLBEING | Deep Sage `#4F6B5C` | 5.85:1 on white, 5.11:1 on beige |
| *Reversed:* Kohum, stroke | Beige `#F4EFE6` | 8.24:1 on Forest |
| *Reversed:* कोऽहम्, dot | `#E3B6A4` | 5.16:1 on Forest (Terracotta `#C78F79` would be 3.43:1) |
| *Reversed:* EMOTIONAL WELLBEING | `#C9D6CB` | 6.27:1 on Forest (Sage `#9BAF9B` would be 4.04:1) |

## Known open points for a designer

- The mark can still hint at a Latin "S", especially at 16 px, because the avagraha glyph itself is S-shaped.
- A long flat stroke with a dot above can resemble some Arabic or Urdu letterforms. Worth a second opinion.
- At header size the mark sits slightly small beside "Kohum". Balance it by eye.
- The About page tells the avagraha story in one line. Remove that line if a different logo is chosen.
