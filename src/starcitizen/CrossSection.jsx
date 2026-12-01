import { useEffect, useRef, useState } from 'react';

// Cross Section's piracy recruitment (ORGS.crossSection in data.js), in the colours of their compass-and-skull mark:
// smoke black, steel, brass and a red glow. It opens on their logo reveal, which plays once when the section comes
// on screen and holds on its last frame, the skull's eyes lit; the heading fades in as it ends. Then the job, step by
// step, the crew's own clips (YouTube Shorts, one playing at a time), and what the crew is like. Reduced motion shows
// the finished mark with everything in place.

const DIR = `${import.meta.env.BASE_URL}uploads/starcitizen/cross-section/`;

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
  const video = useRef(null);
  // Reduced motion: the finished mark as a still, and no reveal.
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [done, setDone] = useState(still);

  useEffect(() => {
    const v = video.current;
    if (done || !v) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        v.play().catch(() => setDone(true));
        // In case it never plays through (data saver, a stalled load), the text still comes in.
        timer = setTimeout(() => setDone(true), 11000);
      },
      { threshold: 0.45 }
    );
    io.observe(v);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [done]);

  return (
    <section id="cross-section" className={`sccs${done ? ' is-done' : ''}`}>
      <div className="sccs__top">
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
              onEnded={() => setDone(true)}
            >
              <source src={`${DIR}reveal.webm`} type="video/webm" />
              <source src={`${DIR}reveal.mp4`} type="video/mp4" />
            </video>
          )}
        </div>
        <div className="sccs__shade" aria-hidden="true" />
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

      <div className="sccs__body">
        <h3 className="sccs__subhead">The job</h3>
        <ol className="sccs__steps">
          {org.steps.map((s, i) => (
            <li key={s.title} className="sccs__step">
              <span className="sccs__num">{['I', 'II', 'III', 'IV'][i] ?? i + 1}</span>
              <h4 className="sccs__steptitle">{s.title}</h4>
              <p className="sccs__steptext">{s.text}</p>
              {i === 0 && (
                <a href="#loadout-mantis" className="sccs__steplink">
                  Mantis loadout →
                </a>
              )}
            </li>
          ))}
        </ol>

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
