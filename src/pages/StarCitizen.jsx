import { useEffect, useState } from 'react';
import Nav from '../components/Nav.jsx';
import { LINKS } from '../config.js';
import { LOADOUTS, META, ORGS } from '../starcitizen/data.js';
import Meta from '../starcitizen/Meta.jsx';
import Hangar from '../starcitizen/Hangar.jsx';
import Blightveil from '../starcitizen/Blightveil.jsx';
import CrossSection from '../starcitizen/CrossSection.jsx';

const BASE = import.meta.env.BASE_URL;

// The page's sections, for the hero's routes and the nav's links (which light up as each one is read).
const SECTIONS = [
  { id: 'meta', name: 'Meta report', note: `${META.patch}${META.sample ? ' · template' : ''}` },
  { id: 'loadouts', name: 'Loadouts', note: `${LOADOUTS.length} ships · where to buy` },
  { id: 'blightveil', name: ORGS.blightveil.name, note: `${ORGS.blightveil.focus} org` },
  { id: 'cross-section', name: ORGS.crossSection.name, note: `${ORGS.crossSection.focus} org` },
];

// The hero's backdrop: BlightVeil footage (from their intro video: a soldier crossing the sand, a fighter over the
// planet, then the capital-ship fleet fight), muted and looping; the poster is its first frame, and with reduced
// motion it stays a still.
function HeroLoop() {
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const poster = `${BASE}uploads/starcitizen/hero.webp`;
  if (still) return <img src={poster} alt="" className="schero__bg" />;
  return (
    <video className="schero__bg schero__bg--video" autoPlay muted loop playsInline poster={poster}>
      <source src={`${BASE}uploads/starcitizen/hero.webm`} type="video/webm" />
      <source src={`${BASE}uploads/starcitizen/hero.mp4`} type="video/mp4" />
    </video>
  );
}

// The section most of the way up the screen.
function useCurrent() {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let on = null;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) on = s.id;
      }
      setCurrent(on);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return current;
}

export default function StarCitizen() {
  const current = useCurrent();
  return (
    <>
      <Nav>
        <div className="scnav">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className={`scnav__link${current === s.id ? ' is-on' : ''}`}>
              {s.name}
            </a>
          ))}
        </div>
      </Nav>

      <header className="schero">
        <HeroLoop />
        <div className="schero__shade" aria-hidden="true" />
        <div className="schero__hud" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <div className="schero__inner">
          <a href={BASE} className="eyebrow schero__eyebrow">
            Zenematics · Build guides
          </a>
          <h1 className="schero__title">Star Citizen</h1>
          <p className="schero__text">
            Ship meta reports, PvP loadouts, and the orgs Zen flies with. Pick a heading, or scroll the whole brief.
          </p>
          <nav className="schero__routes" aria-label="On this page">
            {SECTIONS.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="schero__route">
                <span className="schero__num">{String(i + 1).padStart(2, '0')}</span>
                <span className="schero__routename">{s.name}</span>
                <small className="schero__routenote">{s.note}</small>
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <Meta meta={META} loadouts={LOADOUTS} />
        <Hangar loadouts={LOADOUTS} roles={META.roles} />
        <Blightveil org={ORGS.blightveil} />
        <CrossSection org={ORGS.crossSection} />
      </main>

      <footer className="scfoot">
        <div className="scfoot__inner">
          <a href={BASE} className="scfoot__brand">
            <img src={`${BASE}uploads/zen-logo-white.png`} alt="" />
            Zenematics
          </a>
          <div className="scfoot__links">
            <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer">
              YouTube
            </a>
            <a href={LINKS.twitch} target="_blank" rel="noopener noreferrer">
              Twitch
            </a>
            <a href={LINKS.discord} target="_blank" rel="noopener noreferrer">
              Discord
            </a>
          </div>
          <p className="scfoot__legal">
            Fan content, not endorsed by Cloud Imperium. Star Citizen®, Roberts Space Industries® and Cloud Imperium® are
            trademarks of Cloud Imperium Rights LLC. Ship models from RSI’s holo viewer; ship stats and thumbnails from
            the RSI ship matrix.
          </p>
        </div>
      </footer>
    </>
  );
}
