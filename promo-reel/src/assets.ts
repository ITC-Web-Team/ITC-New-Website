// Captured asset manifest (frames from tech-iitb.org via virtual-time capture; stills are 2x element cutouts).
import { existsSync } from './exists';
export const BG = {
  about: existsSync.about ? 'about' : undefined,
  tech: existsSync.tech_v ? 'tech_v' : undefined,
  ach: existsSync.ach_v ? 'ach_v' : undefined,
  hof: existsSync.hof_v ? 'hof_v' : undefined,
  events: existsSync.events_v ? 'events_v' : undefined,
  team: existsSync.team_v ? 'team_v' : undefined,
  gojo: existsSync.gojo ? 'gojo' : undefined,
};
