'use client';

import { useEffect, useRef, useState } from 'react';
import { fetchAPI, fetchAchievements, fetchCompetitionTeams } from '@/lib/api';
import { LogoTile, ArrowUpRightIcon } from './ui';

const asList = (data) => (Array.isArray(data) ? data : data?.results || []);

// Managers are kept on the Team page with a post like "Quant Club Manager".
// Each club is matched to those posts by a keyword from its name.
const MANAGER_KEYWORDS = [
  ['aeromodelling', 'aeromodelling'],
  ['biox', 'biox'],
  ['chemistry', 'chemistry'],
  ['cyber', 'cyber'],
  ['electronics', 'electronics'],
  ['energy', 'energy'],
  ['krittika', 'krittika'],
  ['maths', 'mnp'],
  ['quant', 'quant'],
  ['tinkerers', 'tinkerers'],
  ['web and coding', 'web and coding'],
];

function managersFor(body, team) {
  const name = String(body.name || '').toLowerCase();
  const hit = MANAGER_KEYWORDS.find(([clubWord]) => name.includes(clubWord));
  if (!hit) return [];
  return team
    .filter((m) => String(m.post || '').toLowerCase().includes(hit[1]) && /manager|secretary/i.test(m.post))
    .map((m) => ({ id: `team-${m.id}`, name: m.name, position: m.post, priority: m.priority ?? 0 }));
}

// Managers first, then conveners, then anyone else; priority breaks ties.
function roleRank(position) {
  const p = String(position || '').toLowerCase();
  if (p.includes('manager')) return 0;
  if (p.includes('convener') || p.includes('convenor')) return 1;
  return 2;
}

function groupPeople(members) {
  const groups = [
    { title: 'Managers', people: [] },
    { title: 'Conveners', people: [] },
    { title: 'Team', people: [] },
  ];
  [...members]
    .sort((a, b) => roleRank(a.position) - roleRank(b.position) || (a.priority ?? 0) - (b.priority ?? 0) || a.name.localeCompare(b.name))
    .forEach((m) => groups[roleRank(m.position)].people.push(m));
  return groups.filter((g) => g.people.length);
}

function formatDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

function Section({ title, children }) {
  return (
    <section className="border-t border-violet-300/15 pt-6">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-violet-200/70">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Side panel with a club's full details: about, contact, people, teams and achievements. */
export default function ClubDetails({ body, onClose }) {
  const [data, setData] = useState({ loading: true, members: [], teams: [], achievements: [] });
  const closeRef = useRef(null);

  useEffect(() => {
    if (!body) return undefined;
    let cancelled = false;
    setData({ loading: true, members: [], teams: [], achievements: [] });

    Promise.allSettled([
      fetchAPI(`/bodies/${body.id}/members/`),
      fetchCompetitionTeams(),
      fetchAchievements(body.name),
      fetchAPI('/team/'),
    ]).then(([members, teams, achievements, team]) => {
      if (cancelled) return;
      const listed = members.status === 'fulfilled' ? asList(members.value) : [];
      const managers = team.status === 'fulfilled' ? managersFor(body, asList(team.value)) : [];
      const known = new Set(listed.map((m) => m.name.trim().toLowerCase()));
      setData({
        loading: false,
        members: [...managers.filter((m) => !known.has(m.name.trim().toLowerCase())), ...listed],
        teams: teams.status === 'fulfilled' ? asList(teams.value).filter((t) => t.recruiting_club?.id === body.id) : [],
        achievements: achievements.status === 'fulfilled' ? asList(achievements.value) : [],
      });
    });

    return () => {
      cancelled = true;
    };
  }, [body]);

  useEffect(() => {
    if (!body) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [body, onClose]);

  if (!body) return null;

  const links = [
    ['Website', body.website],
    ['Instagram', body.instagram],
    ['LinkedIn', body.linkedin],
    ['GitHub', body.github],
    ['Facebook', body.facebook],
  ].filter(([, url]) => url);
  const groups = groupPeople(data.members);

  return (
    <div className="fixed inset-0 z-[80] flex justify-end" role="dialog" aria-modal="true" aria-label={`${body.name} details`}>
      <button type="button" aria-label="Close details" onClick={onClose} className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm" />

      <aside className="relative flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-violet-300/20 bg-[#08040f] shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-violet-300/15 bg-[#08040f]/95 px-6 py-4 backdrop-blur">
          <div className="flex min-w-0 items-center gap-3">
            <LogoTile src={body.logo} name={body.name} className="h-11 w-11 rounded-xl" />
            <h2 className="truncate text-lg font-semibold text-white">{body.name}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="icon-btn shrink-0"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeWidth="1.75" d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-6">
          {(body.description || body.short_description) && (
            <p className="whitespace-pre-line text-sm leading-relaxed text-violet-100/75">{body.description || body.short_description}</p>
          )}

          {(body.contact_email || links.length > 0) && (
            <Section title="Contact">
              {body.contact_email && (
                <a href={`mailto:${body.contact_email}`} className="break-words text-sm text-violet-200 hover:text-white">{body.contact_email}</a>
              )}
              {links.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {links.map(([label, url]) => (
                    <a
                      key={label}
                      href={/^https?:\/\//i.test(url) ? url : `https://${url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/20 px-3 py-1.5 text-xs font-medium text-violet-100/80 transition-colors hover:border-violet-300/50 hover:text-white"
                    >
                      {label}
                      <ArrowUpRightIcon className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </Section>
          )}

          {data.loading && <p className="text-sm text-violet-200/50">Loading details…</p>}

          {groups.map((group) => (
            <Section key={group.title} title={group.title}>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.people.map((person) => (
                  <li key={person.id} className="rounded-xl border border-violet-300/10 bg-violet-500/[0.05] px-3.5 py-2.5">
                    <p className="text-sm font-medium text-white">{person.name}</p>
                    <p className="text-xs text-violet-200/55">{person.position}</p>
                  </li>
                ))}
              </ul>
            </Section>
          ))}

          {data.teams.length > 0 && (
            <Section title="Teams">
              <ul className="space-y-2">
                {data.teams.map((team) => (
                  <li key={team.id || team.name} className="flex items-center gap-3 rounded-xl border border-violet-300/10 bg-violet-500/[0.05] px-3.5 py-3">
                    <LogoTile src={team.logo || body.logo} name={team.name} className="h-9 w-9 rounded-lg" textClass="text-xs" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white">{team.name}</p>
                      {team.focus && <p className="text-xs text-violet-200/55">{team.focus}</p>}
                    </div>
                  </li>
                ))}
              </ul>
              {groups.find((g) => g.title === 'Managers') && (
                <p className="mt-3 text-xs text-violet-200/50">
                  Recruitment by {body.name}. Managers: {groups.find((g) => g.title === 'Managers').people.map((p) => p.name).join(', ')}.
                </p>
              )}
            </Section>
          )}

          {data.achievements.length > 0 && (
            <Section title="Achievements">
              <ul className="space-y-3">
                {data.achievements.map((a) => (
                  <li key={a.id} className="rounded-xl border border-violet-300/10 bg-violet-500/[0.05] px-3.5 py-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-sm font-medium text-white">{a.title}</p>
                      <span className="shrink-0 text-xs text-violet-200/50">{formatDate(a.date)}</span>
                    </div>
                    {a.description && <p className="mt-1.5 text-xs leading-relaxed text-violet-100/60">{a.description}</p>}
                  </li>
                ))}
              </ul>
            </Section>
          )}
        </div>
      </aside>
    </div>
  );
}
