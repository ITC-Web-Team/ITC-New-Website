'use client';

import { useEffect, useState } from 'react';
import Navbar from '../components/navbar';
import SplineScene from '@/app/components/SplineScene';
import { fetchTeam } from '@/lib/api';
import Footer from '../components/footer';
import { PageShell, PageHeader, LoadingState, ErrorState, EmptyState, PersonCard } from '../components/ui';

// Paste the Spline export link here once it's ready (empty = plain black background).
const TEAM_SPLINE_URL = 'https://prod.spline.design/uT-0OHh5zapHkXmE/scene.splinecode';

export default function Team() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchTeam();
        setTeam(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        console.error('Error fetching team:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black text-white">
      <Navbar />

      {/* 3D Spline background scene — interactive */}
      {TEAM_SPLINE_URL && <SplineScene url={TEAM_SPLINE_URL} interactive={true} />}

      <PageShell>
        {/* Intro fills the first screen so the 3D scene stays visible; members start below the fold */}
        <div className="flex min-h-[calc(100svh-9rem)] flex-col justify-between pb-10">
          <PageHeader
            title="Team"
            description="The managers and nominees running our clubs and technical teams at IIT Bombay."
          />
          <a
            href="#team-members"
            onClick={(event) => {
              const target = document.getElementById('team-members');
              if (!target) return;
              event.preventDefault();
              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="group flex w-fit flex-col items-start gap-3 text-sm text-violet-100/60 transition-colors hover:text-white"
          >
            Meet the team
            <span className="relative h-10 w-px overflow-hidden bg-violet-300/20">
              <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-hint_1.8s_ease-in-out_infinite] bg-violet-300 motion-reduce:animate-none" />
            </span>
          </a>
        </div>


        {loading && <LoadingState label="Loading team" />}
        {error && <ErrorState title="Couldn't load the team" message={error} />}
        {!loading && !error && team.length === 0 && <EmptyState>No team members yet.</EmptyState>}

        {!loading && !error && team.length > 0 && (
          <div id="team-members" className="grid scroll-mt-28 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {team.map((member) => (
              <PersonCard
                key={member.id}
                name={member.name}
                role={member.post}
                image={member.image}
                email={member.email}
                linkedin={member.linkedin}
                instagram={member.instagram}
              />
            ))}
          </div>
        )}
      </PageShell>
      <Footer />
    </main>
  );
}
