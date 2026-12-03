import { useEffect, useRef, useState } from 'react';
import { PASSES, followAt, passAt, wipeAt } from './flyby.js';

// An org's four beats (BlightVeil's pillars, Cross Section's job), told on a pinned stage as the page scrolls. Two
// ships fly across left to right (`flight` in flyby.js and flyby3d.js: two Arrows, or a Mantis chasing a Cutlass) and
// the first pair comes in behind them, wiped in from their wake over the title; each beat's letters rise in, its words after, and its clip opens in a
// frame beside it. The second beat's text replaces the first as its clip scans in over the first's and the frame
// changes shape. Then the ships swing back the other way, nearer, wiping in the second pair mirrored (the footage on
// the left), which plays out the same way. Everything is driven by the scroll, eased a little so wheel steps glide;
// under reduced motion the beats are a plain list with the clips' stills.
//
// The org gives the beats (`items`: title, text and its clip's `video`), the clips (`clips`: video, title, text, in
// `dir` as <video>.webm/.mp4/.webp), the intro's `eyebrow` and `title` (drawn; `label` is its words for screen
// readers), and its look: `theme` (scpil--<theme> in starcitizen.css: the colours, and Cross Section's portrait
// frames) and `numerals` ('roman' for I to IV).

// When each pillar's text comes in and goes out, as fractions of the run (the passes are PASSES in flyby.js). The
// second of each pair goes with the next wipe instead.
const TEXT = [
  { in: [0.12, 0.26], out: [0.33, 0.4] },
  { in: [0.37, 0.46] },
  { in: [0.55, 0.67], out: [0.77, 0.84] },
  { in: [0.81, 0.9] },
];
// Each pair's frame: it opens once the wipe has reached it, then the second clip scans in over the first.
const SCREENS = [
  { open: [0.16, 0.27], morph: [0.34, 0.46] },
  { open: [0.6, 0.7], morph: [0.78, 0.9] },
];
// The frame's cut corners (px: top left, top right, bottom right, bottom left) for each clip; it moves its cut to
// the far corner as the clips change.
const NOTCHES = [
  [
    [0, 64, 0, 0],
    [0, 0, 0, 64],
  ],
  [
    [64, 0, 0, 0],
    [0, 0, 64, 0],
  ],
];

const ramp = (t, [a, b]) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, s) => a + (b - a) * s;
const pct = (x) => `${(x * 100).toFixed(2)}%`;

// The frame: open (0 → 1) from a line across its middle; notches cut its corners.
function frame(open, [tl, tr, br, bl]) {
  const top = (1 - open) * 50;
  const bot = 100 - top;
  const n = (v) => (v * open).toFixed(1);
  return `polygon(0 calc(${top}% + ${n(tl)}px), ${n(tl)}px ${top}%, calc(100% - ${n(tr)}px) ${top}%, 100% calc(${top}% + ${n(tr)}px), 100% calc(${bot}% - ${n(br)}px), calc(100% - ${n(br)}px) ${bot}%, ${n(bl)}px ${bot}%, 0 calc(${bot}% - ${n(bl)}px))`;
}

// What shows on the near side of the wipe at x (a fraction of the width), with a soft edge.
const left = (x) => `linear-gradient(90deg, #000 ${pct(x - 0.03)}, transparent ${pct(x + 0.03)})`;
const right = (x) => `linear-gradient(90deg, transparent ${pct(x - 0.03)}, #000 ${pct(x + 0.03)})`;

// A title as letters (each with its index, for the stagger), kept whole word by word so lines only break between
// words.
function Letters({ text }) {
  let i = 0;
  const words = text.split(' ');
  return (
    <span className="scpil__name" style={{ '--n': text.replace(/ /g, '').length }}>
      {words.map((w, k) => (
        <span key={k}>
          {k > 0 && ' '}
          <span className="scpil__word">
            {[...w].map((c) => (
              <span key={i} className="scpil__ch" style={{ '--i': i++ }}>
                {c}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

function Words({ text }) {
  const words = text.split(' ');
  return (
    <p className="scpil__copy" style={{ '--n': words.length }}>
      {words.map((w, k) => (
        <span key={k}>
          {k > 0 && ' '}
          <span className="scpil__w" style={{ '--i': k }}>
            {w}
          </span>
        </span>
      ))}
    </p>
  );
}

const ROMAN = ['I', 'II', 'III', 'IV'];
const numeral = (numerals) => (i) => (numerals === 'roman' ? ROMAN[i] : String(i + 1).padStart(2, '0'));

function Shot({ pillar, dir }) {
  const c = pillar.clip;
  return (
    <div className="scpil__shot">
      <video muted loop playsInline preload="none" poster={`${dir}${c.video}.webp`}>
        <source src={`${dir}${c.video}.webm`} type="video/webm" />
        <source src={`${dir}${c.video}.mp4`} type="video/mp4" />
      </video>
      <p className="scpil__cap">
        <b>{c.title}</b>
        {c.text}
      </p>
    </div>
  );
}

// Reduced motion: the beats as a list, each beside its clip's still.
function Still({ pillars, dir, theme, num }) {
  return (
    <ol className={`scpil scpil--${theme} scpil--still`}>
      {pillars.map((p, i) => (
        <li key={p.title} className="scpil__row">
          <img src={`${dir}${p.clip.video}.webp`} alt="" loading="lazy" className="scpil__still" />
          <div>
            <span className="scpil__num">{num(i)}</span>
            <h3 className="scpil__name">{p.title}</h3>
            <p className="scpil__copy">{p.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function Pillars({ items, clips: list, dir, eyebrow, title, label, flight = 'arrow', theme = 'bv', numerals }) {
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const root = useRef(null);
  const clips = Object.fromEntries(list.map((c) => [c.video, c]));
  const pillars = items.map((p) => ({ ...p, clip: clips[p.clip] }));
  const pairs = [pillars.slice(0, 2), pillars.slice(2, 4)];
  const num = numeral(numerals);

  useEffect(() => {
    if (still) return;
    const run = root.current;
    const stage = run.querySelector('.scpil__stage');
    const all = (s) => [...stage.querySelectorAll(s)];
    const layers = [stage.querySelector('.scpil__intro'), ...all('.scpil__block')];
    const texts = all('.scpil__pillar');
    const screens = all('.scpil__screen');
    const shots = all('.scpil__shot');
    const videos = shots.map((s) => s.querySelector('video'));
    const caps = all('.scpil__cap');
    const scans = all('.scpil__scan');
    const ticks = all('.scpil__tick');
    const flare = stage.querySelector('.scpil__flare');
    const sky = stage.querySelector('.scpil__sky');
    const playing = videos.map(() => false);
    let ships = null;
    let cancelled = false;

    function apply(t) {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const aspect = W / H;
      stage.style.setProperty('--t', t.toFixed(4));

      // The layers either side of a wipe: the title, then the first pair, then the second.
      const pass = passAt(t);
      let show = [true, false, false];
      const masks = ['', '', ''];
      if (pass) {
        const x = wipeAt(flight, pass.p, pass.s, aspect);
        const [from, to] = pass.p === 0 ? [0, 1] : [1, 2];
        show = [0, 1, 2].map((k) => k === from || k === to);
        // The new layer shows in the ships' wake: behind them, whichever way they're flying.
        masks[to] = pass.dir > 0 ? left(x) : right(x);
        masks[from] = pass.dir > 0 ? right(x) : left(x);
      } else if (t >= PASSES[1].to) show = [false, false, true];
      else if (t >= PASSES[0].to) show = [false, true, false];
      layers.forEach((el, k) => {
        el.style.visibility = show[k] ? '' : 'hidden';
        el.style.maskImage = el.style.webkitMaskImage = masks[k];
      });

      // The light the ships throw over the stage as they pass.
      if (pass) {
        const q = followAt(flight, pass.p, pass.s, aspect);
        flare.style.opacity = (Math.sin(Math.PI * pass.s) * 0.9).toFixed(3);
        flare.style.transform = `translate(${((0.5 + q.fx) * W).toFixed(1)}px, ${((0.5 + q.fy) * H).toFixed(1)}px)`;
      } else flare.style.opacity = '0';

      TEXT.forEach((w, i) => {
        const a = ease(ramp(t, w.in));
        const b = w.out ? ease(ramp(t, w.out)) : 0;
        const el = texts[i];
        el.style.setProperty('--in', a.toFixed(3));
        el.style.setProperty('--out', b.toFixed(3));
        // Shown as its layer is (the second of a pair stays in until the next wipe hides the layer).
        el.style.visibility = a > 0 && b < 1 ? 'inherit' : 'hidden';
      });

      SCREENS.forEach((sc, k) => {
        const open = ease(ramp(t, sc.open));
        const m = ease(ramp(t, sc.morph));
        const [n0, n1] = NOTCHES[k];
        screens[k].style.clipPath = frame(open, n0.map((v, j) => lerp(v, n1[j], m)));
        screens[k].style.transform = `scale(${(0.94 + 0.06 * open - 0.035 * Math.sin(Math.PI * m)).toFixed(4)})`;
        const [first, second] = [shots[k * 2], shots[k * 2 + 1]];
        // The second clip scans in from the top over the first, which dims and pushes in behind it.
        second.style.clipPath = `inset(0 0 ${pct(1 - m)} 0)`;
        second.style.visibility = m > 0 ? '' : 'hidden';
        first.style.visibility = m < 1 ? '' : 'hidden';
        first.style.filter = `brightness(${(1 - 0.55 * m).toFixed(3)})`;
        videos[k * 2].style.transform = `scale(${(1.08 - 0.08 * open + 0.1 * m).toFixed(4)})`;
        scans[k].style.top = pct(m);
        scans[k].style.opacity = m > 0 && m < 1 ? '1' : '0';
        caps[k * 2].style.opacity = Math.max(0, 1 - m * 2).toFixed(3);
        caps[k * 2 + 1].style.opacity = Math.max(0, m * 2 - 1).toFixed(3);
        // Only what's on screen plays.
        const on = show[k + 1] && open > 0;
        [on && m < 1, on && m > 0].forEach((want, j) => {
          const i = k * 2 + j;
          if (want === playing[i]) return;
          playing[i] = want;
          if (want) videos[i].play().catch(() => {});
          else videos[i].pause();
        });
      });

      // The pillar being read, along the bottom.
      const current = TEXT.reduce((c, w, i) => (t >= lerp(w.in[0], w.in[1], 0.3) ? i : c), -1);
      ticks.forEach((el, i) => {
        el.classList.toggle('is-on', i === current);
        el.classList.toggle('is-past', i < current);
      });
      stage.classList.toggle('has-ticks', current >= 0);

      ships?.render(t);
    }

    // The scroll sets where the run should be; what's shown eases towards it, so wheel steps glide.
    let target = 0;
    let shown = -1;
    let frameId = 0;
    let before = 0;
    const measure = () => {
      const travel = run.offsetHeight - stage.offsetHeight;
      return travel > 0 ? Math.min(1, Math.max(0, -run.getBoundingClientRect().top / travel)) : 0;
    };
    const tick = (now) => {
      frameId = 0;
      const dt = before ? Math.min(0.1, (now - before) / 1000) : 1 / 60;
      before = now;
      target = measure();
      shown = shown < 0 ? target : shown + (target - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - shown) < 0.0003) shown = target;
      apply(shown);
      if (shown !== target) frameId = requestAnimationFrame(tick);
      else before = 0;
    };
    const kick = () => {
      if (!frameId) frameId = requestAnimationFrame(tick);
    };
    const resize = () => {
      shown = -1;
      kick();
    };
    apply((shown = target = measure()));
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', resize);

    // The ships load as the run comes near.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || ships) return;
        near.disconnect();
        import('./flyby3d.js').then((m) => {
          if (cancelled) return;
          try {
            ships = m.mount(sky, flight);
            ships.render(shown);
          } catch {
            // No WebGL: the pillars still wipe in, without the ships.
          }
        });
      },
      { rootMargin: '150% 0px' }
    );
    near.observe(run);

    return () => {
      cancelled = true;
      near.disconnect();
      removeEventListener('scroll', kick);
      removeEventListener('resize', resize);
      cancelAnimationFrame(frameId);
      ships?.dispose();
      videos.forEach((v) => v.pause());
    };
  }, [still, flight]);

  if (still) return <Still pillars={pillars} dir={dir} theme={theme} num={num} />;

  return (
    <div ref={root} className={`scpil scpil--${theme}`}>
      {/* For screen readers, the title and the beats as a list; the stage is all show. */}
      <p className="sr-only">{label}</p>
      <ol className="sr-only">
        {pillars.map((p) => (
          <li key={p.title}>
            <h3>{p.title}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
      <div className="scpil__stage" aria-hidden="true">
        <div className="scpil__stars" />
        <div className="scpil__intro">
          <span className="eyebrow scpil__eyebrow">{eyebrow}</span>
          {title}
        </div>
        {pairs.map((pair, k) => (
          <div key={k} className={`scpil__block${k ? ' is-flip' : ''}`}>
            <div className="scpil__inner">
              <div className="scpil__texts">
                {pair.map((p, j) => (
                  <div key={p.title} className="scpil__pillar">
                    <span className="scpil__numwrap">
                      <span className="scpil__num">{num(k * 2 + j)}</span>
                    </span>
                    <span className="scpil__bar" />
                    <Letters text={p.title} />
                    <Words text={p.text} />
                  </div>
                ))}
              </div>
              <div className="scpil__screen">
                {pair.map((p) => (
                  <Shot key={p.title} pillar={p} dir={dir} />
                ))}
                <span className="scpil__scan" />
                <span className="scpil__lines" />
              </div>
            </div>
          </div>
        ))}
        <div className="scpil__flare" />
        <div className="scpil__sky" />
        <ol className="scpil__ticks">
          {pillars.map((p, i) => (
            <li key={p.title} className="scpil__tick">
              <b>{num(i)}</b>
              <span>{p.title}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
