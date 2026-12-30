// Zenderal release stage: 'Alpha' | 'Beta' | 'Release'
export const ZENDERAL_STAGE = 'Release';
// The released list's version, shown on the badges in place of the stage once it's 'Release'.
export const ZENDERAL_VERSION = '1.0.0';

// Social links, used by the home hero and the Zenderal page.
export const LINKS = {
  twitch: 'https://www.twitch.tv/zenematics',
  youtube: 'https://www.youtube.com/@Zenematics',
  discord: 'https://discord.com/invite/aunT9MdevX',
  patreon: 'https://www.patreon.com/cw/relentlesszen',
};

export const stageLabel = (stage) => (stage === 'Release' ? ZENDERAL_VERSION : `${stage} · In testing`);

// YouTube video IDs (the part after `watch?v=`) shown in the home hero panels
// while hovered. Leave one empty to show no video on that panel. The Zenderal
// panel plays the growing-vines logo instead.
export const PANEL_VIDEOS = {
  content: 'cEvT3NjZgRw',
};
