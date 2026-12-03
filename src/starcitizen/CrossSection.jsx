import { useRef, useState } from 'react';
import { useMarkReveal } from './reveal.js';
import Pillars from './Pillars.jsx';

// Cross Section's piracy recruitment (ORGS.crossSection in data.js), in the colours of their compass-and-skull mark:
// smoke black, steel, brass and a red glow. The header opens out of the compass (reveal.js): it rests solid on black
// (compass-mark.webp, cut from their RSI logo), then their logo reveal video starts and shows through the compass's
// silhouette as it grows until the dial covers the screen; the video holds on its last frame, the skull's eyes lit,
// and the heading fades in. Then the job, step by step, on a pinned stage as a Mantis chases a Cutlass past with its
// QED field up (Pillars.jsx, as BlightVeil's pillars), each step with a clip in a 16:9 frame as BlightVeil's are; then their Shorts to play
// (YouTube, one at a time) and what the crew is like. Reduced motion shows the finished mark with everything in place.

const DIR = `${import.meta.env.BASE_URL}uploads/starcitizen/cross-section/`;
// compass-mark.webp's size, and its dial (the largest solid circle): centre as fractions of the art's width and
// height, radius as a fraction of its width. compass-mask.png is its silhouette: the ring and the four points.
const MARK = { w: 894, ratio: 848 / 894, cx: 0.5022, cy: 0.5, radius: 0.3546 };
const MASK = `${DIR}compass-mask.png`;
// The title the chase wipes away, set as the crew's Shorts set theirs: a white line over a big red one, in the
// site's Futura.
const STAGE_LABEL = 'Where others see risk, find the opening';
const STAGE_TITLE = (
  <span className="scpil__cstitle">
    <span>Where others see risk</span>
    <b>Find the opening</b>
  </span>
);

// The Shorts: posters in a row (a sideways strip on phones); playing one swaps it for the player, and any other that
// was playing goes back to its poster.
function Clips({ clips }) {
  const [playing, setPlaying] = useState(null);
  return (
    <div className="sccs__clips">
      <h3 className="sccs__subhead">From the snareline</h3>
      <ul className="sccs__cliplist">
        {clips.list.map((c) => (
          <li key={c.youtube} className={`sccs__clip${playing === c.youtube ? ' is-playing' : ''}`}>
            <div className="sccs__clipframe">
              {playing === c.youtube ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${c.youtube}?autoplay=1&loop=1&playlist=${c.youtube}&rel=0&playsinline=1`}
                  title={c.title}
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                />
              ) : (
                <button type="button" className="sccs__clipplay" onClick={() => setPlaying(c.youtube)}>
                  <img src={`${DIR}clips/${c.youtube}.webp`} alt="" loading="lazy" width="405" height="720" />
                  <span className="sccs__clipicon" aria-hidden="true" />
                  <span className="sr-only">Play {c.title}</span>
                </button>
              )}
            </div>
            <span className="sccs__cliptitle">{c.title}</span>
          </li>
        ))}
      </ul>
      <p className="sccs__clipsnote">
        Shorts from {clips.channel.name}’s channel. More on{' '}
        <a href={clips.channel.url} target="_blank" rel="noopener noreferrer">
          YouTube ↗
        </a>{' '}
        and{' '}
        <a href={clips.tiktok} target="_blank" rel="noopener noreferrer">
          TikTok ↗
        </a>
      </p>
    </div>
  );
}

export default function CrossSection({ org }) {
  const root = useRef(null);
  const video = useRef(null);
  // Reduced motion: the finished mark as a still, the heading in place, and no reveal.
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  // The logo reveal plays once, as the compass starts to open.
  useMarkReveal(root, { prefix: 'sccs', mark: MARK, mask: MASK, onOpen: () => video.current?.play().catch(() => {}) });

  return (
    <section ref={root} id="cross-section" className={`sccs${still ? ' is-done' : ''}`}>
      <div className="sccs__run">
        <div className="sccs__top">
          <div className="sccs__portal">
            <div className="sccs__media">
              {still ? (
                <img src={`${DIR}compass.webp`} alt="" className="sccs__video" />
              ) : (
                <video
                  ref={video}
                  className="sccs__video"
                  muted
                  playsInline
                  preload="auto"
                  poster={`${DIR}compass-plain.webp`}
                >
                  <source src={`${DIR}reveal.webm`} type="video/webm" />
                  <source src={`${DIR}reveal.mp4`} type="video/mp4" />
                </video>
              )}
            </div>
            <div className="sccs__shade" aria-hidden="true" />
          </div>
          <img
            src={`${DIR}compass-mark.webp`}
            alt=""
            className="sccs__art"
            width="894"
            height="848"
            aria-hidden="true"
          />
          <span className="sccs__byline" aria-hidden="true">
            {org.name}
          </span>
          <div className="sccs__inner">
            <div className="eyebrow-row">
              <span className="eyebrow sccs__eyebrow">Org recruitment · {org.focus}</span>
              <span className="sccs__sid">[{org.sid}]</span>
            </div>
            <h2 className="sccs__title">{org.name}</h2>
            <p className="sccs__lead">{org.lead}</p>
            <p className="sccs__kicker">{org.kicker}</p>
          </div>
        </div>
      </div>

      <Pillars
        items={org.steps}
        clips={org.reel}
        dir={DIR}
        eyebrow="The job"
        title={STAGE_TITLE}
        label={STAGE_LABEL}
        flight="chase"
        theme="cs"
        numerals="roman"
      />

      <div className="sccs__body">
        <p className="sccs__mantis">
          Every job starts with the snare. <a href="#loadout-mantis">Mantis loadout →</a>
        </p>

        {org.clips && <Clips clips={org.clips} />}

        <div className="sccs__values">
          {org.values.map((v) => (
            <div key={v.title} className="sccs__value">
              <h4>{v.title}</h4>
              <p>{v.text}</p>
            </div>
          ))}
        </div>

        <div className="sccs__cta">
          <p className="sccs__ctatext">Looking for a crew that picks its targets?</p>
          <div className="sccs__actions">
            {org.discord && (
              <a href={org.discord} target="_blank" rel="noopener noreferrer" className="sccs__btn sccs__btn--brass">
                Join the Discord
              </a>
            )}
            <a href={org.links} target="_blank" rel="noopener noreferrer" className="sccs__btn">
              All their links ↗
            </a>
            <a href={org.rsi} target="_blank" rel="noopener noreferrer" className="sccs__btn">
              RSI org page ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
