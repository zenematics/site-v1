import { useEffect, useState } from 'react';
import Nav from '../components/Nav.jsx';
import { LINKS } from '../config.js';
import { LOADOUTS, META, ORGS, PIRACY } from '../starcitizen/data.js';
import { LANES, SYSTEMS } from '../starcitizen/systems.js';
import Meta from '../starcitizen/Meta.jsx';
import Hangar from '../starcitizen/Hangar.jsx';
import Piracy from '../starcitizen/Piracy.jsx';
import Blightveil from '../starcitizen/Blightveil.jsx';
import CrossSection from '../starcitizen/CrossSection.jsx';

const BASE = import.meta.env.BASE_URL;

// The page's sections, for the hero's routes and the nav's links (which light up as each one is read).
const SECTIONS = [
  { id: 'meta', name: 'Meta report', note: META.sections.map((s) => s.name).join(' · ') },
  { id: 'loadouts', name: 'Loadouts', note: `${LOADOUTS.length} PvP fits · crafted parts` },
  { id: 'piracy', name: 'Piracy report', note: `${PIRACY.spots.length} hot spots · ${SYSTEMS.map((s) => s.name).join(', ')}` },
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

// Arriving on a section's link (the home page's buttons: #meta, #piracy …): the browser looks for the anchor before
// React has drawn the sections and doesn't look again, so jump there once they're in, and again when the page has
// loaded (fonts and images can move it) unless the reader has scrolled by then. `#loadout-<id>` and `#piracy-<id>`
// have no element of their own; the hangar and the piracy report open those.
function useArrival() {
  useEffect(() => {
    const el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    // Instant: the page's smooth scrolling is for its own nav links, not for arriving.
    const go = () => el.scrollIntoView({ behavior: 'instant' });
    go();
    let moved = false;
    const stop = () => {
      moved = true;
    };
    const settle = () => {
      if (!moved) go();
    };
    const input = ['wheel', 'touchstart', 'keydown', 'mousedown'];
    input.forEach((e) => addEventListener(e, stop, { passive: true }));
    let frame = 0;
    if (document.readyState === 'complete') frame = requestAnimationFrame(settle);
    else addEventListener('load', settle, { once: true });
    return () => {
      input.forEach((e) => removeEventListener(e, stop));
      removeEventListener('load', settle);
      cancelAnimationFrame(frame);
    };
  }, []);
}

export default function StarCitizen() {
  const current = useCurrent();
  useArrival();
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
          {/* The official logo from CIG's fankit (brand/), shown exactly as supplied: its guidelines rule out recolouring,
              outlines, shadows and effects, so only its entrance moves. Amber brackets lock on, the logo is uncovered
              from its emblem outwards with a scan line just ahead of each edge, and the brackets settle back. */}
          <h1 className="schero__title">
            <span className="schero__lock" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </span>
            <span className="schero__scan" aria-hidden="true">
              <i />
              <i />
            </span>
            <img
              src={`${BASE}uploads/starcitizen/brand/star-citizen-logo.png`}
              alt="Star Citizen"
              width="1280"
              height="175"
              className="schero__logo"
            />
          </h1>
          <p className="schero__text">
            Ship meta reports, PvP loadouts, where to hunt, and the orgs Zen flies with. Pick a heading, or scroll the whole brief.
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
          {/* CIG's fankit asks fan sites to show its Made By The Community logo and this trademark notice where visitors
              see them; the footer repeats the notice. */}
          <p className="schero__fan">
            <img
              src={`${BASE}uploads/starcitizen/brand/made-by-the-community.png`}
              alt="Made by the community"
              width="192"
              height="192"
            />
            <span>
              Star Citizen®, Roberts Space Industries® and Cloud Imperium® are registered trademarks of Cloud Imperium
              Rights LLC.
            </span>
          </p>
        </div>
      </header>

      <main>
        <Meta meta={META} loadouts={LOADOUTS} />
        <Hangar loadouts={LOADOUTS} meta={META} />
        <Piracy report={PIRACY} systems={SYSTEMS} lanes={LANES} meta={META} loadouts={LOADOUTS} />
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
            registered trademarks of Cloud Imperium Rights LLC. Star Citizen logo from the RSI Fankit; ship models from
            RSI’s holo viewer; ship stats and thumbnails from the RSI ship matrix; star system positions from the Star Citizen
            Wiki API; prices from UEX.
          </p>
        </div>
      </footer>
    </>
  );
}
