/**
 * API client utility for Next.js frontend
 * Calls the backend directly — CORS_ALLOW_ALL_ORIGINS=True is set on Django.
 * No proxy needed. Works from both browser and Next.js server.
 */

const getApiBase = () => {
  if (typeof window !== 'undefined') {
    // Browser always hits the public backend directly. CORS is allowed.
    return 'https://backend.tech-iitb.org/api';
  }
  // Server-side uses the env var if available, otherwise falls back to public url
  return (
    process.env.BACKEND_INTERNAL_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    'https://backend.tech-iitb.org/api'
  ).replace(/\/+$/, '');
};

const CSEC_BODY_ALIASES = new Set([
  'cyber security community',
  'cybersecurity community',
]);

export function isCsecBody(body) {
  const name = String(body?.name || '').trim().toLowerCase();
  return name.includes('csec') || CSEC_BODY_ALIASES.has(name);
}



export async function fetchAPI(endpoint, options = {}) {
  const apiBase = getApiBase();
  const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${apiBase}${formattedEndpoint}`;
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });
  
  if (!response.ok) {
    const error = new Error(`API Error: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  
  return response.json();
}

/**
 * Fetch all bodies (clubs, tech teams, communities)
 * @param {number} type - Body type: 0=CLUBS, 1=TECH TEAMS, 2=COMMUNITIES
 */
export async function fetchBodies(type = null) {
  try {
    const endpoint = type !== null ? `/bodies/?type=${type}` : '/bodies/';
    return await fetchAPI(endpoint);
  } catch (err) {
    console.warn(`fetchBodies failed for type=${type}:`, err);
    return [];
  }
}

/**
 * Fetch single body by ID
 */
export async function fetchBodyById(id) {
  return fetchAPI(`/bodies/${id}/`);
}

/**
 * Fetch achievements with optional body filter
 * @param {string} bodyName - Optional body name to filter achievements
 */
export async function fetchAchievements(bodyName = null) {
  try {
    const endpoint = bodyName ? `/achievements/?body=${encodeURIComponent(bodyName)}` : '/achievements/';
    return await fetchAPI(endpoint);
  } catch (err) {
    console.warn(`fetchAchievements failed:`, err);
    return [];
  }
}

/**
 * Fetch achievements grouped by year with fallback
 * @param {string} bodyName - Optional body name to filter achievements
 */
export async function fetchAchievementsByYear(bodyName = null) {
  try {
    const endpoint = bodyName ? `/achievements/by_year/?body=${encodeURIComponent(bodyName)}` : '/achievements/by_year/';
    return await fetchAPI(endpoint);
  } catch (err) {
    console.warn(`fetchAchievementsByYear action endpoint returned error, falling back to manual grouping:`, err);
    const achievementsData = await fetchAchievements(bodyName);
    const list = Array.isArray(achievementsData) ? achievementsData : achievementsData.results || [];
    
    // Group achievements by year manually
    const grouped = {};
    for (const item of list) {
      if (item.date) {
        const year = new Date(item.date).getFullYear();
        if (!grouped[year]) grouped[year] = [];
        grouped[year].push(item);
      }
    }
    return grouped;
  }
}

/**
 * Fetch all bodies for filter dropdown with fallback
 */
export async function fetchBodiesForFilter() {
  try {
    return await fetchAPI('/achievements/bodies/');
  } catch (err) {
    console.warn(`fetchBodiesForFilter action endpoint failed, falling back to fetchBodies():`, err);
    return await fetchBodies();
  }
}

/**
 * Fetch all portals
 */
export async function fetchPortals() {
  try {
    return await fetchAPI('/portals/');
  } catch (err) {
    console.warn(`fetchPortals failed:`, err);
    return [];
  }
}

/**
 * Fetch all cabinet members
 */
// Lower priority number first, then name. Applied on the client as well, so the
// order is right even if the backend returns members unsorted or with ties.
export function sortByPriority(list) {
  const items = Array.isArray(list) ? list : list?.results || [];
  const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
  // Array.prototype.sort is stable, so items without a priority keep the
  // backend's order.
  return [...items].sort((a, b) => {
    const pa = num(a?.priority);
    const pb = num(b?.priority);
    if (pa === null || pb === null) return 0;
    if (pa !== pb) return pa - pb;
    return String(a?.name || '').localeCompare(String(b?.name || ''));
  });
}

export async function fetchCabinet() {
  try {
    return sortByPriority(await fetchAPI('/cabinet/'));
  } catch (err) {
    console.warn(`fetchCabinet failed:`, err);
    return [];
  }
}

/**
 * Fetch all InterIIT years
 */
export async function fetchInterIIT() {
  try {
    return await fetchAPI('/interiit/');
  } catch (err) {
    console.warn(`fetchInterIIT failed:`, err);
    return [];
  }
}

/**
 * Fetch single InterIIT by ID
 */
export async function fetchInterIITById(id) {
  return fetchAPI(`/interiit/${id}/`);
}

/**
 * Fetch all galleries
 */
export async function fetchGalleries() {
  try {
    return await fetchAPI('/gallery/');
  } catch (err) {
    console.warn(`fetchGalleries failed:`, err);
    return [];
  }
}

/**
 * Fetch all work reports
 */
export async function fetchWorkReports() {
  try {
    return await fetchAPI('/workreports/');
  } catch (err) {
    console.warn(`fetchWorkReports failed:`, err);
    return [];
  }
}

/**
 * Fetch all calendar events (workshops, sessions, competitions)
 */
export async function fetchEvents() {
  try {
    const data = await fetchAPI('/events/');
    return Array.isArray(data) ? data : data.results || [];
  } catch (err) {
    console.warn(`fetchEvents failed:`, err);
    return [];
  }
}

/**
 * Fetch team members (managers / nominees) for the Team page
 */
export async function fetchTeam() {
  try {
    const data = await fetchAPI('/team/');
    return sortByPriority(data);
  } catch (err) {
    console.warn(`fetchTeam failed:`, err);
    return [];
  }
}

/**
 * Best external link for a club / tech team: website, then LinkedIn, Instagram,
 * GitHub, Facebook. Returns null when none is set (no internal fallback page).
 */
export function getBodyLink(body) {
  const raw = [body?.website, body?.linkedin, body?.instagram, body?.github, body?.facebook]
    .map((v) => String(v || '').trim())
    .find(Boolean);
  if (!raw) return null;
  return /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
}

/**
 * ITC competition teams: year-round squads that compete nationally and
 * internationally and recruit through a club.
 *
 * The backend is the source of truth (/api/competition-teams/). Until that
 * endpoint exists (backend not redeployed yet) or if the request fails, this
 * built-in copy is shown instead, with each team's recruiting club looked up
 * from the clubs list so its logo still appears. A backend that responds,
 * even with an empty list, always wins.
 */
const COMPETITION_TEAMS_FALLBACK = [
  { id: 'quant', name: 'IITB Quant Team', focus: 'Quantitative finance and trading competitions', clubMatch: 'quant', priority: 1 },
  { id: 'ai-ml', name: 'IITB AI-ML Team', focus: 'AI/ML competitions and hackathons', clubMatch: 'web and coding', logo: '/img/competition/team-aiml.png', priority: 2 },
  { id: 'breachers', name: 'IITB Breachers', focus: 'Cybersecurity capture-the-flag (CTF) competitions', clubMatch: 'cyber', priority: 3 },
  { id: 'endeavour', name: 'Team Endeavour', focus: 'National and international Robowars competitions', clubMatch: 'tinkerers', logo: '/img/competition/team-endeavour.png', priority: 4 },
];

export async function fetchCompetitionTeams() {
  try {
    const data = await fetchAPI('/competition-teams/');
    return Array.isArray(data) ? data : data?.results || [];
  } catch (err) {
    console.warn('fetchCompetitionTeams failed, using the built-in list:', err);
    const clubs = await fetchBodies(0);
    const list = Array.isArray(clubs) ? clubs : clubs?.results || [];
    return COMPETITION_TEAMS_FALLBACK.map(({ clubMatch, ...team }) => {
      const club = list.find((c) => String(c.name || '').toLowerCase().includes(clubMatch));
      return { ...team, logo: team.logo || null, recruiting_club: club ? { id: club.id, name: club.name, logo: club.logo } : null };
    });
  }
}
