// BlightVeil's lettering, for headings set in their logo's type (Blightveil.jsx's "Enlist here", the pillars' title in
// Pillars.jsx; BvType.jsx draws them). Each glyph is a list of polygons in the logo's own pixels (logo.webp): cap
// height 213, strokes 41, bar ends cut back 30 across a stroke. B, E, G, H, I, L and T are traced from the logo; the
// rest are drawn from its parts: C, O, D and U take the G's rounded corners, F the E's bars, M, N and Y the V's
// diagonals, R the B's bowl, and S and R the slit that cuts the B's middle bar off its stem. Plain JS, so node can
// import it to preview a heading.
const C = 213;
const S = 41;
const D = 30;
const W = 208;
const M0 = 85;
const M1 = 126;
const GAP = 12;
const SPACE = 84;
const R_OUT = 52;
const R_IN = 18;

// A quarter of a rounded corner: centre, radius, from and to in degrees (y down, so 270 is straight up).
function arc(cx, cy, r, from, to, steps = 6) {
  const pts = [];
  for (let k = 0; k <= steps; k++) {
    const a = ((from + ((to - from) * k) / steps) * Math.PI) / 180;
    pts.push([Math.round((cx + r * Math.cos(a)) * 10) / 10, Math.round((cy + r * Math.sin(a)) * 10) / 10]);
  }
  return pts;
}

const GLYPHS = {
  B: [
    [[0, 0], [0, C], [156, C], [173, 209], [187, 201], [201, 186], [207, 174], [211, 156], [209, 130], [203, 115], [194, 103], [205, 87], [211, 63], [208, 41], [197, 21], [179, 6], [161, 0]],
    [[42, S], [153, S], [165, 50], [168, 56], [167, 72], [159, 82], [153, M0], [53, M0], [83, M1], [150, M1], [161, 131], [168, 142], [168, 155], [165, 162], [158, 169], [151, 172], [S, 171]],
  ],
  C: [
    [
      ...arc(R_OUT, R_OUT, R_OUT, 270, 180),
      ...arc(R_OUT, C - R_OUT, R_OUT, 180, 90),
      [W - D, C],
      [W, C - S],
      ...arc(S + R_IN, C - S - R_IN, R_IN, 90, 180),
      ...arc(S + R_IN, S + R_IN, R_IN, 180, 270),
      [W - D, S],
      [W, 0],
    ],
  ],
  D: [
    [[0, 0], ...arc(W - R_OUT, R_OUT, R_OUT, 270, 360), ...arc(W - R_OUT, C - R_OUT, R_OUT, 0, 90), [0, C]],
    [[S, S], ...arc(W - S - R_IN, S + R_IN, R_IN, 270, 360), ...arc(W - S - R_IN, C - S - R_IN, R_IN, 0, 90), [S, C - S]],
  ],
  E: [[[0, 0], [0, C], [W - D, C], [W, C - S], [S, C - S], [S, M1], [133, M1], [133, M0], [S, M0], [S, S], [W - D, S], [W, 0]]],
  F: [[[0, 0], [0, C], [S, C], [S, M1], [133, M1], [133, M0], [S, M0], [S, S], [W - D, S], [W, 0]]],
  G: [
    [[23, 12], [9, 27], [3, 39], [0, 50], [0, 163], [5, 179], [15, 194], [30, 206], [51, C], [209, C], [209, M0], [56, M0], [86, M1], [167, M1], [167, 172], [58, 172], [51, 169], [44, 162], [S, 153], [S, 60], [44, 52], [49, 46], [60, S], [209, S], [209, 0], [56, 0], [37, 4]],
  ],
  H: [
    [[0, 0], [S, 0], [S, C + 6], [0, C + 61]],
    [[207, -61], [167, -6], [167, M0], [52, M0], [82, M1], [167, M1], [167, C], [207, C]],
  ],
  I: [[[0, 0], [S, 0], [S, C], [0, C]]],
  // The logo's long I, running on below the line.
  '|': [[[0, 0], [S, 0], [S, C + 6], [0, C + 61]]],
  L: [[[0, 0], [0, C], [W, C], [W - D, C - S], [S, C - S], [S, 0]]],
  M: [[[0, 0], [52, 0], [120, 108], [188, 0], [240, 0], [240, C], [199, C], [199, 59.5], [120, 185], [S, 59.5], [S, C], [0, C]]],
  N: [[[0, 0], [52, 0], [W - S, 147], [W - S, 0], [W, 0], [W, C], [W - S, C], [S, 53], [S, C], [0, C]]],
  O: [
    [...arc(R_OUT, R_OUT, R_OUT, 180, 270), ...arc(W - R_OUT, R_OUT, R_OUT, 270, 360), ...arc(W - R_OUT, C - R_OUT, R_OUT, 0, 90), ...arc(R_OUT, C - R_OUT, R_OUT, 90, 180)],
    [...arc(S + R_IN, S + R_IN, R_IN, 180, 270), ...arc(W - S - R_IN, S + R_IN, R_IN, 270, 360), ...arc(W - S - R_IN, C - S - R_IN, R_IN, 0, 90), ...arc(S + R_IN, C - S - R_IN, R_IN, 90, 180)],
  ],
  R: [
    [[0, 0], [161, 0], [179, 6], [197, 21], [208, 41], [211, 63], [208, 85], [197, 105], [179, 120], [161, M1], [83, M1], [53, M0], [153, M0], [159, 82], [167, 72], [168, 56], [165, 50], [153, S], [S, S], [S, C], [0, C]],
    [[96, M1 + GAP], [152, M1 + GAP], [W + 3, C], [W - 53, C]],
  ],
  S: [
    [[0, 0], [W, 0], [W - D, S], [S, S], [S, M1], [0, M1]],
    [[53, M0], [W, M0], [W, C], [0, C], [D, C - S], [W - S, C - S], [W - S, M1], [83, M1]],
  ],
  T: [[[0, 0], [0, S], [77, S], [77, C], [118, C], [118, S], [250, S], [220, 0]]],
  U: [
    [[0, 0], [S, 0], ...arc(S + R_IN, C - S - R_IN, R_IN, 180, 90), ...arc(W - S - R_IN, C - S - R_IN, R_IN, 90, 0), [W - S, 0], [W, 0], ...arc(W - R_OUT, C - R_OUT, R_OUT, 0, 90), ...arc(R_OUT, C - R_OUT, R_OUT, 90, 180)],
  ],
  Y: [[[0, 0], [50, 0], [104, 75], [158, 0], [W, 0], [125, 118], [125, C], [83, C], [83, 118]]],
};
const WIDTH = Object.fromEntries(Object.entries(GLYPHS).map(([k, polys]) => [k, Math.max(...polys.flat().map(([x]) => x))]));

// Set lines of type. Each line is a list of runs, [text, tone]; the tones come back as one path each. Lines are centred
// (or left-aligned) and `leading` apart, baseline to cap, in the logo's pixels; the view takes in everything that
// runs above the first line or below the last.
export function setType(lines, { leading = 72, align = 'center' } = {}) {
  const set = lines.map((runs) => {
    let x = 0;
    const out = [];
    for (const [text, tone] of runs) {
      for (const ch of text.toUpperCase()) {
        if (ch === ' ') {
          x += SPACE - GAP;
          continue;
        }
        out.push({ tone, x, polys: GLYPHS[ch] });
        x += WIDTH[ch] + GAP;
      }
    }
    return { out, width: x - GAP };
  });
  const width = Math.max(...set.map((l) => l.width));
  const paths = {};
  let top = 0;
  let bottom = 0;
  set.forEach((line, i) => {
    const dx = align === 'center' ? (width - line.width) / 2 : 0;
    const dy = i * (C + leading);
    for (const { tone, x, polys } of line.out) {
      for (const poly of polys) {
        const pts = poly.map(([px, py]) => {
          top = Math.min(top, py + dy);
          bottom = Math.max(bottom, py + dy);
          return `${Math.round((px + x + dx) * 10) / 10} ${Math.round((py + dy) * 10) / 10}`;
        });
        paths[tone] = `${paths[tone] ? `${paths[tone]} ` : ''}M${pts.join(' ')}Z`;
      }
    }
  });
  return { viewBox: `0 ${top} ${Math.ceil(width)} ${bottom - top}`, paths };
}
