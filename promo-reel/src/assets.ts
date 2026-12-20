// Captured asset manifest (frames from tech-iitb.org via virtual-time capture; stills are 2x element cutouts).
import { existsSync } from './exists';
export const CLUB_FRAMES = ['club0', 'club1', 'club3', 'club5', 'club7', 'club11', 'club10', 'club2'];
export const ACH_CARDS = [0, 1, 2, 3, 4, 5].map((i) => ({ src: `stills/ach_${i}.png`, aspect: i < 3 ? 386.66 / 371 : 386.66 / 362.25 }));
export const HOF_CARD = { src: 'stills/interiit_card.png', aspect: 1.87 };
export const BG = {
  about: existsSync.about ? 'about' : undefined,
  tech: existsSync.tech_v ? 'tech_v' : undefined,
  ach: existsSync.ach_v ? 'ach_v' : undefined,
  hof: existsSync.hof_v ? 'hof_v' : undefined,
  events: existsSync.events_v ? 'events_v' : undefined,
  team: existsSync.team_v ? 'team_v' : undefined,
  gojo: existsSync.gojo ? 'gojo' : undefined,
};

// Region of the team grid (1x page px inside the 1920×1080 capture viewport) around the hovered cards.
export const GOJO = { region: { x: 545, y: 0, w: 640, h: 690 }, scale: 2, count: 110 };
