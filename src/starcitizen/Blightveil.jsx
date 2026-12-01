import { useEffect, useRef, useState } from 'react';

// BlightVeil's PvP recruitment (ORGS.blightveil in data.js): the logo's crimson and mint on near-black. Footage is
// from their "vs Hyperion" video, cut before its outro (which has the old logo): a muted loop behind the header, three
// clips that play while on screen, and the whole reel with sound in a dialog. Their tournament run is a YouTube
// stream, embedded only when played.
//
// The header opens out of the mark, as the Zenderal page's sections open out of its emblem: the section pins
// (.scbv__top over .scbv__run), the crimson mark rests in the middle of a black screen, then it fades as the footage
// shows through its silhouette (mark-mask.png: the mark with its holes filled), which grows from the sun until the
// sun covers the screen; then the header fades in. Reduced motion leaves a plain header.

const DIR = `${import.meta.env.BASE_URL}uploads/starcitizen/blightveil/`;
// mark.webp's size, and its sun (the largest solid circle above the V): centre as fractions of the art's width and
// height, radius as a fraction of its width.
const MARK = { w: 600, ratio: 858 / 600, cx: 0.5, cy: 0.2238, radius: 0.1536 };
const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x) => x * x * (3 - 2 * x);

function useReveal(root) {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = root.current;
    const run = section.querySelector('.scbv__run');
    const pin = run.querySelector('.scbv__top');
    const portal = pin.querySelector('.scbv__portal');
    const art = pin.querySelector('.scbv__art');
    const byline = pin.querySelector('.scbv__byline');
    const inner = pin.querySelector('.scbv__inner');
    const shade = pin.querySelector('.scbv__shade');
    const mask = `url(${DIR}mark-mask.png)`;
    section.classList.add('is-portal');
    let frame = 0;
    const update = () => {
      frame = 0;
      // 0 as the pin sticks, 1 as it lets go; the mark rests at 0, so it scrolls in with the pin first.
      const t = ramp(-run.getBoundingClientRect().top, 0, run.offsetHeight - pin.offsetHeight);
      const text = ease(ramp(t, 0.55, 0.72));
      inner.style.opacity = text.toFixed(3);
      // Hidden until it fades in, so its buttons can't be clicked through the mark.
      inner.style.visibility = text > 0 ? '' : 'hidden';
      // The footage shows bright through the mark; the shade that keeps the text readable comes in with the text.
      shade.style.opacity = (0.3 + 0.7 * text).toFixed(3);
      if (t === 1) {
        portal.style.maskImage = portal.style.maskSize = portal.style.maskPosition = '';
        art.style.opacity = byline.style.opacity = '0';
        return;
      }
      // The mark is centred at rest; it grows about the sun's centre until the sun covers the farthest corner.
      const W = pin.offsetWidth;
      const H = pin.offsetHeight;
      const w0 = Math.min(W * 0.5, (H * 0.56) / MARK.ratio);
      const ax = W / 2;
      const ay = H / 2 - (0.5 - MARK.cy) * w0 * MARK.ratio;
      const w1 = Math.hypot(Math.max(ax, W - ax), Math.max(ay, H - ay)) / MARK.radius;
      const w = w0 * (w1 / w0) ** ease(ramp(t, 0.08, 0.6));
      const h = w * MARK.ratio;
      const x = ax - MARK.cx * w;
      const y = ay - MARK.cy * h;
      portal.style.maskImage = mask;
      portal.style.maskSize = `${w.toFixed(1)}px ${h.toFixed(1)}px`;
      portal.style.maskPosition = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      const solid = 1 - ease(ramp(t, 0.04, 0.24));
      art.style.opacity = solid.toFixed(3);
      art.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(w / MARK.w).toFixed(4)})`;
      byline.style.opacity = solid.toFixed(3);
      byline.style.transform = `translate(${ax}px, ${(y + h + 28).toFixed(1)}px) translateX(-50%)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
      section.classList.remove('is-portal');
      for (const el of [portal, art, byline, inner, shade]) el.removeAttribute('style');
    };
  }, [root]);
}

// Plays while at least half on screen (and not under reduced motion), paused otherwise.
function useInView(ref, { play = true } = {}) {
  useEffect(() => {
    const v = ref.current;
    if (!v || !play || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [ref, play]);
}

function Loop({ name, className }) {
  const ref = useRef(null);
  useInView(ref);
  return (
    <video ref={ref} className={className} muted loop playsInline preload="none" poster={`${DIR}${name}.webp`}>
      <source src={`${DIR}${name}.webm`} type="video/webm" />
      <source src={`${DIR}${name}.mp4`} type="video/mp4" />
    </video>
  );
}

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// The tournament stream: YouTube's thumbnail and a play button until it's clicked, then the player (the no-cookie
// one) from the start time, so nothing loads from YouTube unless it's played.
function Tournament({ t }) {
  const [playing, setPlaying] = useState(false);
  const watch = `https://www.youtube.com/watch?v=${t.youtube}&t=${t.start}s`;
  return (
    <div className="scbv__tourney">
      <div className="scbv__tourneytext">
        <span className="eyebrow scbv__eyebrow">Tournament · {t.round}</span>
        <h3 className="scbv__tourneytitle">{t.title}</h3>
        <p className="scbv__tourneylead">{t.text}</p>
        <a href={watch} target="_blank" rel="noopener noreferrer" className="scbv__tourneylink">
          Watch on YouTube from {clock(t.start)} ↗
        </a>
        <p className="scbv__tourneyhost">Stream by {t.host}</p>
      </div>
      <div className="scbv__tourneyframe">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${t.youtube}?start=${t.start}&autoplay=1&rel=0`}
            title={`${t.title} · ${t.round}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" className="scbv__tourneyplay" onClick={() => setPlaying(true)}>
            <img
              src={`https://i.ytimg.com/vi/${t.youtube}/maxresdefault.jpg`}
              alt=""
              loading="lazy"
              width="1280"
              height="720"
            />
            <span className="scbv__playicon scbv__playicon--big" aria-hidden="true" />
            <span className="scbv__tourneyat">
              Play from {clock(t.start)}
              <small>Loads the YouTube player</small>
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function Blightveil({ org }) {
  const root = useRef(null);
  useReveal(root);
  const dialog = useRef(null);
  const reel = useRef(null);
  const open = () => {
    dialog.current.showModal();
    reel.current.currentTime = 0;
    reel.current.play().catch(() => {});
  };
  const close = () => {
    reel.current.pause();
    dialog.current.close();
  };

  return (
    <section ref={root} id="blightveil" className="scbv">
      <div className="scbv__run">
        <div className="scbv__top">
          <div className="scbv__portal">
            <Loop name="loop" className="scbv__bg" />
            <div className="scbv__shade" aria-hidden="true" />
          </div>
          <img src={`${DIR}mark.webp`} alt="" className="scbv__art" width="600" height="858" aria-hidden="true" />
          <span className="scbv__byline" aria-hidden="true">
            {org.name}
          </span>
          <div className="scbv__inner">
            <div className="eyebrow-row">
              <span className="eyebrow scbv__eyebrow">Org recruitment · {org.focus}</span>
              <span className="scbv__sid">[{org.sid}]</span>
            </div>
            <h2 className="sr-only">{org.name}</h2>
            <img src={`${DIR}logo.webp`} alt="" className="scbv__logo" width="1800" height="775" />
            <p className="scbv__motto">{org.motto}</p>
            <p className="scbv__lead">{org.lead}</p>
            <div className="scbv__actions">
              <a href={org.discord} target="_blank" rel="noopener noreferrer" className="scbv__btn scbv__btn--mint">
                Join the Discord
              </a>
              <button type="button" className="scbv__btn scbv__btn--play" onClick={open}>
                <span className="scbv__playicon" aria-hidden="true" />
                Watch the reel
              </button>
              <a href={org.rsi} target="_blank" rel="noopener noreferrer" className="scbv__btn scbv__btn--ghost">
                RSI org page ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="scbv__body">
        <ol className="scbv__pillars">
          {org.pillars.map((p, i) => (
            <li key={p.title} className="scbv__pillar">
              <span className="scbv__num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="scbv__pillartitle">{p.title}</h3>
              <p className="scbv__pillartext">{p.text}</p>
            </li>
          ))}
        </ol>

        <div className="scbv__clips">
          {org.clips.map((c) => (
            <figure key={c.video} className="scbv__clip">
              <Loop name={c.video} className="scbv__video" />
              <figcaption className="scbv__cap">
                <b>{c.title}</b>
                {c.text}
              </figcaption>
            </figure>
          ))}
        </div>

        {org.tournament && <Tournament t={org.tournament} />}

        <div className="scbv__join">
          <img src={`${DIR}mark.webp`} alt="" className="scbv__mark" width="600" height="858" />
          <div>
            <h3 className="scbv__jointitle">What we ask</h3>
            <ul className="scbv__asks">
              {org.asks.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <div className="scbv__actions">
              <a href={org.discord} target="_blank" rel="noopener noreferrer" className="scbv__btn scbv__btn--mint">
                Join the Discord
              </a>
              <a href={org.rsi} target="_blank" rel="noopener noreferrer" className="scbv__btn scbv__btn--ghost">
                Apply on RSI ↗
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* A click on the backdrop (the dialog itself, outside its content) closes it. */}
      <dialog
        ref={dialog}
        className="scbv__dialog"
        onClose={() => reel.current?.pause()}
        onClick={(e) => e.target === dialog.current && close()}
        aria-label={org.reel}
      >
        <div className="scbv__dialoghead">
          <span className="eyebrow">{org.reel}</span>
          <button type="button" className="scbv__close" onClick={close} aria-label="Close">
            ×
          </button>
        </div>
        <video ref={reel} className="scbv__reel" controls playsInline preload="none" poster={`${DIR}reel.webp`}>
          <source src={`${DIR}reel.mp4`} type="video/mp4" />
        </video>
      </dialog>
    </section>
  );
}
