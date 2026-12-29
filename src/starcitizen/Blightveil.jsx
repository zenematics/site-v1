import { useEffect, useRef, useState } from 'react';
import { useMarkReveal } from './reveal.js';
import Pillars from './Pillars.jsx';
import BvType from './BvType.jsx';
import { setType } from './bvLetters.js';

// BlightVeil's PvP recruitment (ORGS.blightveil in data.js): the logo's crimson and mint on near-black. Footage is
// from their "vs Hyperion" video, cut before its outro (which has the old logo): a muted loop behind the header, a
// clip for each of their pillars (told as two Arrows fly past, Pillars.jsx), and the whole reel with sound in a
// dialog. Their tournament run is a YouTube stream, embedded only when played.
//
// The header opens out of the crimson mark (reveal.js), the footage showing through it as it grows from the sun.

const DIR = `${import.meta.env.BASE_URL}uploads/starcitizen/blightveil/`;
// mark.webp's size, and its sun (the largest solid circle above the V): centre as fractions of the art's width and
// height, radius as a fraction of its width. mark-mask.png is the mark with its holes filled.
const MARK = { w: 600, ratio: 858 / 600, cx: 0.5, cy: 0.2238, radius: 0.1536 };
const MASK = `${DIR}mark-mask.png`;
// "ENLIST HERE" in the logo's type (bvLetters.js): mint and crimson as BLIGHT and VEIL are, the I crimson and running
// below the line as the logo's.
const ENLIST = setType([[['ENL', 'mint'], ['|', 'red'], ['ST ', 'mint'], ['HERE', 'red']]]);
// The title the Arrows wipe away over the pillars, in the logo's type: mint over crimson over mint, as BLIGHT and VEIL.
const PILLARS_TITLE = 'Become the difficulty setting';
const PILLARS_TYPE = setType([[['Become the', 'mint']], [['Difficulty', 'red']], [['Setting', 'mint']]]);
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
  useMarkReveal(root, { prefix: 'scbv', mark: MARK, mask: MASK });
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

      <Pillars
        items={org.pillars}
        clips={org.clips}
        dir={DIR}
        eyebrow={`What ${org.name} stand for`}
        title={<BvType type={PILLARS_TYPE} className="scpil__title" />}
        label={PILLARS_TITLE}
        flight="arrow"
        theme="bv"
      />

      <div className="scbv__body">
        {org.tournament && <Tournament t={org.tournament} />}

        <div className="scbv__join">
          <div className="scbv__lockup">
            <img src={`${DIR}mark.webp`} alt="" className="scbv__mark" width="600" height="858" />
            <h3 className="scbv__jointitle">
              <span className="sr-only">Enlist here</span>
              <BvType type={ENLIST} className="scbv__enlist" />
            </h3>
          </div>
          <span className="scbv__cta">
            <a href={org.discord} target="_blank" rel="noopener noreferrer" className="scbv__btn scbv__btn--mint scbv__btn--big">
              Join the Discord
              <span className="scbv__arrow" aria-hidden="true" />
            </a>
          </span>
          <a href={org.rsi} target="_blank" rel="noopener noreferrer" className="scbv__apply">
            or apply on RSI ↗
          </a>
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
