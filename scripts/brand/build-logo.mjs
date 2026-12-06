#!/usr/bin/env node
// Builds the PROVISIONAL Kohum logo set (avagraha-path mark + bilingual wordmark)
// for testing on the site. The logo direction is still pending the counsellor's
// decision (requirements Section 17, item 15).
//
//   node scripts/brand/build-logo.mjs
//
// Input:  brand/source/wordmark-parts.svg (outlines: Tiro Devanagari "कोऽहम्",
//         "Who am I?", "EMOTIONAL WELLBEING"; see brand/README.md). The Latin name
//         "Kohum" is outlined here from Lora Medium (the site's self-hosted font),
//         matched to the source's size, baseline and letter-spacing. The practice
//         chose the spelling "Kohum" (domain kohum.org); कोऽहम् is unchanged.
// Output: public/brand/*.svg, public/favicon.svg, and PNGs (via headless Chrome
//         and macOS sips) for the Apple touch icon, app icon and social image.
//
// Colours follow requirements 4.6. Every text-bearing colour passes 4.5:1 on its
// background (see CONTRAST below), even though WCAG exempts logotypes.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, mkdtempSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SRC = join(ROOT, 'brand/source/wordmark-parts.svg');
const OUT = join(ROOT, 'public/brand');

const C = {
  forest: '#344B40', beige: '#F4EFE6', white: '#FFFFFF',
  deepTerracotta: '#8A4F3C', deepSage: '#4F6B5C', sage: '#9BAF9B',
  // Reversed (on Forest): lighter shades so small text still passes 4.5:1.
  revAccent: '#E3B6A4', // 5.16:1 on Forest (Terracotta #C78F79 is only 3.43:1)
  revSub: '#C9D6CB', // 6.27:1 on Forest (Sage #9BAF9B is only 4.04:1)
};
export const CONTRAST = {
  'Kohum, Forest on white / beige': '9.43 / 8.24',
  'Devanagari + dot, Deep Terracotta on white / beige': '6.43 / 5.62',
  'Descriptor, Deep Sage on white / beige': '5.85 / 5.11',
  'Reversed Kohum + stroke, Beige on Forest': '8.24',
  'Reversed Devanagari + dot, #E3B6A4 on Forest': '5.16',
  'Reversed descriptor, #C9D6CB on Forest': '6.27',
};

// ---------- Avagraha-path mark (64-unit design grid) ----------
// A tapered stroke drawn from the avagraha ऽ: thick in the foreground, thinning
// as it winds up towards a point (the self).
//
// Revision 2 (pushed away from a Latin "S"): the stroke starts as a long, flat
// path along the ground, makes one switchback, and opens upward at the top, with
// the point floating above it. A letter S has two balanced bowls; this has a
// long base, a single turn and an open end, so it reads as a path, not a glyph.
const SEGMENTS = [
  [[2, 55], [14, 55], [26, 55.5], [36, 53]],
  [[36, 53], [47, 50], [50, 41], [43, 36.5]],
  [[43, 36.5], [37, 32.5], [24, 33], [24, 25]],
  [[24, 25], [24, 19], [28, 15.5], [33, 14]],
];
const R_START = 4.2, R_END = 1.3;
const DOT = { cx: 43, cy: 10.5, r: 4.4 };

const bez = (p, t) => [0, 1].map((i) => (1 - t) ** 3 * p[0][i] + 3 * (1 - t) ** 2 * t * p[1][i] + 3 * (1 - t) * t ** 2 * p[2][i] + t ** 3 * p[3][i]);
const dbez = (p, t) => [0, 1].map((i) => 3 * (1 - t) ** 2 * (p[1][i] - p[0][i]) + 6 * (1 - t) * t * (p[2][i] - p[1][i]) + 3 * t ** 2 * (p[3][i] - p[2][i]));
const f = (n) => +n.toFixed(2);

function strokeOutline() {
  const N = 40, pts = [];
  SEGMENTS.forEach((s, j) => {
    for (let i = j ? 1 : 0; i <= N; i++) {
      const t = i / N, [x, y] = bez(s, t);
      let [dx, dy] = dbez(s, t);
      const len = Math.hypot(dx, dy) || 1;
      pts.push({ x, y, nx: -dy / len, ny: dx / len });
    }
  });
  const left = [], right = [];
  pts.forEach((p, i) => {
    const r = R_START + (R_END - R_START) * (i / (pts.length - 1));
    left.push(`${f(p.x + p.nx * r)} ${f(p.y + p.ny * r)}`);
    right.push(`${f(p.x - p.nx * r)} ${f(p.y - p.ny * r)}`);
  });
  const a = pts[0], b = pts[pts.length - 1];
  // Ink bounds: every outline point, both round caps and the dot.
  const xs = [], ys = [];
  pts.forEach((p, i) => {
    const r = R_START + (R_END - R_START) * (i / (pts.length - 1));
    xs.push(p.x - r, p.x + r);
    ys.push(p.y - r, p.y + r);
  });
  xs.push(DOT.cx - DOT.r, DOT.cx + DOT.r);
  ys.push(DOT.cy - DOT.r, DOT.cy + DOT.r);
  return {
    bounds: { x0: f(Math.min(...xs)), y0: f(Math.min(...ys)), x1: f(Math.max(...xs)), y1: f(Math.max(...ys)) },
    d: `M${left.join(' L')} L${right.reverse().join(' L')} Z`,
    caps: [`<circle cx="${f(a.x)}" cy="${f(a.y)}" r="${R_START}"/>`, `<circle cx="${f(b.x)}" cy="${f(b.y)}" r="${R_END}"/>`],
  };
}
const STROKE = strokeOutline();
const markShapes = (ink, accent) =>
  `<g fill="${ink}"><path d="${STROKE.d}"/>${STROKE.caps.join('')}</g><circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.r}" fill="${accent}"/>`;
// Bounds of the mark's ink in the 64-unit grid, measured from the geometry.
const MARK = STROKE.bounds;

// ---------- Wordmark parts from the outlined source ----------
if (!existsSync(SRC)) {
  console.error(`Wordmark source not found: ${SRC}`);
  process.exit(1);
}
const src = readFileSync(SRC, 'utf8');
const paths = [...src.matchAll(/<path\b[^>]*>/g)].map((m) => ({
  d: m[0].match(/\sd="([^"]+)"/)[1],
  fill: (m[0].match(/\sfill="([^"]+)"/) || [])[1]?.toUpperCase(),
}));
const byFill = (hex) => paths.filter((p) => p.fill === hex.toUpperCase());
const [DEVANAGARI, WHO] = byFill(C.deepTerracotta); // y 30.7–66.6 and 70.6–80.2
const SUB = byFill(C.deepSage)[0]; // y 89.6–98.1
if (!DEVANAGARI || !WHO || !SUB) {
  console.error('Unexpected wordmark structure: expected 2 × Deep Terracotta and a Deep Sage path.');
  process.exit(1);
}

// ---------- The Latin name, outlined from Lora Medium ----------
// Calibrated so "Koham" drawn this way overlays the outlined "Koham" in the
// original wordmark, requirements/logos/1-bilingual-horizontal.svg
// (size 63.943, baseline 59.977, +0.3675 tracking per letter gap).
const BRAND = 'Kohum';
const LORA = join(ROOT, 'node_modules/@fontsource/lora/files/lora-latin-500-normal.woff');
const loraBuf = readFileSync(LORA);
const lora = opentype.parse(loraBuf.buffer.slice(loraBuf.byteOffset, loraBuf.byteOffset + loraBuf.byteLength));
function outline(text, x, y, size, tracking) {
  // Plain Latin layout (advance widths + pair kerning); no complex shaping needed.
  const path = new opentype.Path(), scale = size / lora.unitsPerEm;
  const glyphs = [...text].map((ch) => lora.charToGlyph(ch));
  glyphs.forEach((g, i) => {
    path.extend(g.getPath(x, y, size));
    const next = glyphs[i + 1];
    x += g.advanceWidth * scale + (next ? lora.getKerningValue(g, next) * scale + tracking : 0);
  });
  return path;
}
const wordPath = outline(BRAND, 0.011, 59.977, 63.943, 0.3675);
const WORD = { d: wordPath.toPathData(2), box: wordPath.getBoundingBox() };
// The source placed its divider and Devanagari for a name ending at x = 210.7.
// Shift them by the difference so the spacing after the name stays identical.
const SOURCE_NAME_RIGHT = 3.4 + 207.3;
const SHIFT = f(WORD.box.x2 - SOURCE_NAME_RIGHT);
const DIVIDER_X = f(229.48 + SHIFT);

const svg = (vb, w, h, label, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" role="img" aria-label="${label}"><title>${label}</title>${body}</svg>\n`;

// Place the mark so its ink spans [top, bottom] in wordmark units; returns its transform and right edge.
function placeMark(top, bottom, left = 2) {
  const s = (bottom - top) / (MARK.y1 - MARK.y0);
  const tx = left - MARK.x0 * s, ty = top - MARK.y0 * s;
  return { transform: `translate(${f(tx)} ${f(ty)}) scale(${f(s)})`, right: left + (MARK.x1 - MARK.x0) * s };
}

const NAME = 'Kohum Emotional Wellbeing';
const LABEL_FULL = `${NAME}. कोऽहम्, Who am I?`;

function lockups() {
  const out = {};
  // Full lockup: mark spans the whole wordmark (top of Kohum to the descriptor).
  {
    const m = placeMark(11.7, 98.1);
    const dx = f(m.right + 18 - 2.9);
    const W = f(dx + 333 + SHIFT), H = 104;
    const body = (ink, accent, sub, rule, deva) =>
      `<g transform="${m.transform}">${markShapes(ink, accent)}</g>` +
      `<g transform="translate(${dx} 0)"><path d="${WORD.d}" fill="${ink}"/>` +
      `<line x1="${DIVIDER_X}" y1="22" x2="${DIVIDER_X}" y2="84" stroke="${rule}" stroke-width="1.6"/>` +
      `<g transform="translate(${SHIFT} 0)"><path d="${DEVANAGARI.d}" fill="${deva}"/><path d="${WHO.d}" fill="${deva}"/></g>` +
      `<path d="${SUB.d}" fill="${sub}"/></g>`;
    out['kohum-lockup.svg'] = svg(`0 0 ${W} ${H}`, W, H, LABEL_FULL, body(C.forest, C.deepTerracotta, C.deepSage, C.sage, C.deepTerracotta));
    out['kohum-lockup-reversed.svg'] = svg(`0 0 ${W} ${H}`, W, H, LABEL_FULL, body(C.beige, C.revAccent, C.revSub, C.deepSage, C.revAccent));
    out._full = { W, H };
  }
  // Header lockup: mark + Kohum + divider + कोऽहम् (the tiny lines would be ~5 px in a header).
  {
    const top = 11.7, bottom = 66.6, m = placeMark(top, bottom, 1);
    // A generous gap keeps the mark reading as a symbol, not as an "S" before "Kohum".
    const dx = f(m.right + 26 - 3.4);
    const W = f(dx + 332 + SHIFT), y0 = 9, H = 60;
    const body =
      `<g transform="${m.transform}">${markShapes(C.forest, C.deepTerracotta)}</g>` +
      `<g transform="translate(${dx} 0)"><path d="${WORD.d}" fill="${C.forest}"/>` +
      `<line x1="${DIVIDER_X}" y1="26" x2="${DIVIDER_X}" y2="64" stroke="${C.sage}" stroke-width="1.6"/>` +
      `<g transform="translate(${SHIFT} 0)"><path d="${DEVANAGARI.d}" fill="${C.deepTerracotta}"/></g></g>`;
    out['kohum-lockup-header.svg'] = svg(`0 ${y0} ${W} ${H}`, W, H, `${NAME}. कोऽहम्`, body);
    out._header = { W, H, wordX: f(dx + WORD.box.x1) };
  }
  return out;
}

const L = lockups();
const MARK_VB = `${MARK.x0 - 1} ${MARK.y0 - 1} ${f(MARK.x1 - MARK.x0 + 2)} ${f(MARK.y1 - MARK.y0 + 2)}`;
const icon = (size) => {
  // Rounded Forest tile with the reversed mark, centred and scaled to ~78%.
  const s = 0.78, cx = (MARK.x0 + MARK.x1) / 2, cy = (MARK.y0 + MARK.y1) / 2;
  const t = `translate(${f(32 - cx * s)} ${f(32 - cy * s)}) scale(${s})`;
  return svg('0 0 64 64', size, size, `${NAME} icon`, `<rect width="64" height="64" rx="14" fill="${C.forest}"/><g transform="${t}">${markShapes(C.beige, C.revAccent)}</g>`);
};

mkdirSync(OUT, { recursive: true });
const files = {
  'kohum-mark.svg': svg(MARK_VB, 48, 58, `${NAME} mark`, markShapes(C.forest, C.deepTerracotta)),
  'kohum-icon.svg': icon(64),
  'kohum-lockup.svg': L['kohum-lockup.svg'],
  'kohum-lockup-reversed.svg': L['kohum-lockup-reversed.svg'],
  'kohum-lockup-header.svg': L['kohum-lockup-header.svg'],
};
for (const [name, body] of Object.entries(files)) writeFileSync(join(OUT, name), body);
writeFileSync(join(ROOT, 'public/favicon.svg'), icon(32));
writeFileSync(join(ROOT, 'src/lib/brand.json'), JSON.stringify({ full: L._full, header: L._header, provisional: true }, null, 2) + '\n');
writeFileSync(
  join(ROOT, 'src/styles/brand.generated.css'),
  `/* Generated by scripts/brand/build-logo.mjs. Do not edit. */\n` +
    `/* Indent that starts text under the K of Kohum in the header lockup. */\n` +
    `:root { --brand-sub-indent: ${((L._header.wordX / L._header.W) * 100).toFixed(2)}%; }\n`,
);

// ---------- PNGs (Apple touch icon, app icon, social image) ----------
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(CHROME) || process.platform !== 'darwin') {
  console.warn('Skipping PNGs: needs Google Chrome and macOS sips. SVGs were written.');
} else {
  const tmp = mkdtempSync(join(tmpdir(), 'kohum-logo-'));
  const shot = (html, w, h, out) => {
    const page = join(tmp, 'p.html');
    writeFileSync(page, `<!doctype html><html><body style="margin:0">${html}</body></html>`);
    // Headless Chrome will not render narrower than 500 px, so shoot at >= 500 and crop.
    const vw = Math.max(w, 500), vh = Math.max(h, 500);
    const raw = join(tmp, 'raw.png');
    spawnSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--user-data-dir=${join(tmp, 'prof')}`, `--window-size=${vw},${vh}`, `--screenshot=${raw}`, `file://${page}`], { stdio: 'ignore' });
    spawnSync('sips', ['--cropOffset', '0', '0', '-c', String(h), String(w), raw, '--out', out], { stdio: 'ignore' });
  };
  const tile = (px) => icon(px).replace('<svg ', '<svg style="display:block" ');
  shot(tile(512), 512, 512, join(OUT, 'kohum-icon-512.png'));
  spawnSync('sips', ['-z', '180', '180', join(OUT, 'kohum-icon-512.png'), '--out', join(ROOT, 'public/apple-touch-icon.png')], { stdio: 'ignore' });
  spawnSync('sips', ['-z', '32', '32', join(OUT, 'kohum-icon-512.png'), '--out', join(OUT, 'kohum-icon-32.png')], { stdio: 'ignore' });

  // Open Graph image: 1200 x 630, full lockup on Warm Beige.
  const lw = 900, lh = Math.round((lw * L._full.H) / L._full.W);
  const og = `<div style="width:1200px;height:630px;background:${C.beige};display:grid;place-items:center">` +
    L['kohum-lockup.svg'].replace(/width="[^"]+" height="[^"]+"/, `width="${lw}" height="${lh}"`) + `</div>`;
  shot(og, 1200, 630, join(OUT, 'kohum-og.png'));
  rmSync(tmp, { recursive: true, force: true });
}

console.log('Built provisional logo set in public/brand/ (mark, icon, lockups, PNGs) and public/favicon.svg');
