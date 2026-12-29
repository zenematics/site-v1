import { useRef, useState } from 'react';
import { LINKS, PANEL_VIDEOS, stageLabel } from '../config.js';
import Logo from '../zenderal/Logo.jsx';
import YouTube from './YouTube.jsx';
import { SC_BACKDROP, SC_BADGE, SC_CLIP, SC_LOGO, SC_MARK, SC_NOTICE, ScLinks, useOpenPlay } from './Hero.jsx';

const BASE = import.meta.env.BASE_URL;

// The home hero on phones: the desktop accordion turned on its side. The three
// sections share one screen as bands; tapping one grows it to show its content
// while the others shrink to slim bars with their name and mark. No page scroll.
//
// Each band is 'idle' (none open), 'on' (open) or 'off' (another is open).
function Band({ state, theme, label, accent, onOpen, back, mark, idle, children }) {
  const open = state === 'on';
  return (
    <section
      className={`mband mband--${theme} is-${state}`}
      style={{ '--accent': accent }}
      onClick={open ? undefined : onOpen}
      onKeyDown={open ? undefined : (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen())}
      role={open ? undefined : 'button'}
      tabIndex={open ? undefined : 0}
      aria-expanded={open}
      aria-label={open ? undefined : label}
    >
      {back}
      {mark && <img src={mark.src} alt="" className="mband__mark" style={{ aspectRatio: mark.ratio }} />}
      <div className="mband__idle" aria-hidden="true">{idle}</div>
      <div className="mband__name" aria-hidden="true">{label}</div>
      <div className="mband__full" inert={!open}>{children}</div>
      <div className="mband__bar" />
    </section>
  );
}

function Idle({ eyebrow, title, meta }) {
  return (
    <>
      <span className="eyebrow mband__eyebrow">{eyebrow}</span>
      <span className="mband__title">{title}</span>
      <span className="mband__meta">
        <span className="mband__rule" />
        {meta}
      </span>
    </>
  );
}

// The Star Citizen video, in the band's video slot: plays muted (with controls) while the band is open.
function BandClip({ on }) {
  const ref = useRef(null);
  useOpenPlay(ref, on);
  return (
    <div className="mband__video mband__video--wide">
      <video ref={ref} muted loop playsInline controls preload="none" poster={`${SC_CLIP}.webp`} aria-label="Star Citizen PvP">
        <source src={`${SC_CLIP}.webm`} type="video/webm" />
        <source src={`${SC_CLIP}.mp4`} type="video/mp4" />
      </video>
    </div>
  );
}

export default function MobileHero({ zenderalStage = 'Beta' }) {
  const [active, setActive] = useState(null);
  const state = (i) => (active == null ? 'idle' : active === i ? 'on' : 'off');

  return (
    <header id="top" className="mhero">
      <Band
        state={state(0)}
        theme="content"
        label="Watch Zen"
        accent="#6a2fd6"
        onOpen={() => setActive(0)}
        back={<div className="mband__white" />}
        mark={{ src: `${BASE}uploads/zen-logo-black.png`, ratio: '1' }}
        idle={<Idle eyebrow="Content" title="Watch Zen" meta="Twitch · YouTube · Discord" />}
      >
        {PANEL_VIDEOS.content && (
          <div className="mband__video">
            <YouTube id={PANEL_VIDEOS.content} title="Zenematics video" on={state(0) === 'on'} />
          </div>
        )}
        <span className="eyebrow mband__eyebrow">Content</span>
        <h2 className="sr-only">Watch Zen</h2>
        <p className="mband__desc">
          Live modded playthroughs on Twitch, edited guides and showcases on YouTube, and a community on Discord.
        </p>
        <div className="actions actions--lead">
          <a href={LINKS.discord} target="_blank" rel="noopener noreferrer" className="btn btn--dark-solid">Discord</a>
          <a href={LINKS.twitch} target="_blank" rel="noopener noreferrer" className="btn btn--dark-outline">Twitch</a>
          <a href={LINKS.youtube} target="_blank" rel="noopener noreferrer" className="btn btn--dark-outline">YouTube</a>
          <a href={LINKS.patreon} target="_blank" rel="noopener noreferrer" className="btn btn--dark-outline">Patreon</a>
        </div>
      </Band>

      <Band
        state={state(1)}
        theme="starcitizen"
        label="Star Citizen"
        accent="#e0953d"
        onOpen={() => setActive(1)}
        back={
          <>
            {/* The Fankit wallpaper, unfiltered: a dark layer dims it instead. */}
            <img src={SC_BACKDROP} alt="" className="mband__bg mband__bg--asis" />
            <div className="mband__dim" />
            <div className="mband__scrim" />
          </>
        }
        mark={SC_MARK}
        idle={<Idle eyebrow="PvP · Piracy" title="Star Citizen" meta="Meta · Loadouts · Orgs" />}
      >
        <BandClip on={state(1) === 'on'} />
        <span className="eyebrow mband__eyebrow">PvP · Piracy</span>
        <h2 className="panel__sclogo mband__sclogo">
          <img src={SC_LOGO} alt="Star Citizen" width="1280" height="175" />
        </h2>
        <p className="mband__desc">
          Ship meta reports, PvP loadouts with crafted parts, and the orgs Zen flies with: BlightVeil for PvP, Cross
          Section for piracy.
        </p>
        <ScLinks />
        <p className="panel__legal">
          <img src={SC_BADGE} alt="Made by the community" width="192" height="192" />
          {SC_NOTICE}
        </p>
      </Band>

      <Band
        state={state(2)}
        theme="zenderal"
        label="Zenderal"
        accent="#c9c5bd"
        onOpen={() => setActive(2)}
        back={
          <>
            <img src={`${BASE}uploads/zenderal/screenshots/backgrounds/ark.webp`} alt="" className="mband__bg" />
            <div className="mband__scrim" />
          </>
        }
        mark={{ src: `${BASE}uploads/zenderal-emblem.webp`, ratio: '1378 / 1141' }}
        idle={<Idle eyebrow="Modlist" title="Zenderal" meta={`${zenderalStage} · Enderal`} />}
      >
        {/* Remounts on each open, so the vines grow again. */}
        {state(2) === 'on' && <Logo className="panel__logo mband__logo" />}
        <h2 className="sr-only">Zenderal</h2>
        <div className="eyebrow-row">
          <span className="eyebrow mband__eyebrow">Modlist</span>
          <span className="stage-badge">{stageLabel(zenderalStage)}</span>
        </div>
        <p className="mband__desc">
          A Wabbajack modlist for Enderal: Forgotten Stories. Install steps and FAQs, plus gameplay guides for races,
          perks, spells, combat and controller support.
        </p>
        <div className="actions actions--lead">
          <a href={`${BASE}zenderal/`} className="btn btn--light-solid">Explore</a>
          <a href={`${BASE}zenderal/docs/#readme`} className="btn btn--light-outline">Install</a>
          <a href={`${BASE}zenderal/guide/`} className="btn btn--light-outline">Guides</a>
          <a href={LINKS.discord} target="_blank" rel="noopener noreferrer" className="btn btn--light-outline">Support</a>
        </div>
      </Band>
    </header>
  );
}
