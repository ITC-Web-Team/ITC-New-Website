'use client';

import { useEffect, useState } from 'react';
import Navbar from '../components/navbar';
import SplineScene from '@/app/components/SplineScene';
import { fetchBodies, fetchCompetitionTeams, getBodyLink } from '@/lib/api';
import Footer from '../components/footer';
import { PageShell, PageIntro, SectionHeader, LoadingState, ErrorState, EmptyState, BodyCard, CompetitionTeamCard, ArrowRightIcon } from '../components/ui';

export default function TechTeams() {
  const [bodies, setBodies] = useState([]);
  const [competitionTeams, setCompetitionTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch tech teams (type=1)
        const data = await fetchBodies(1);
        setBodies(Array.isArray(data) ? data : data.results || []);
      } catch (err) {
        console.error('Error fetching tech teams:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Competition teams load on their own, so a problem here never hides the tech teams.
    fetchCompetitionTeams().then(setCompetitionTeams);
  }, []);

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-black text-white">
      <Navbar />

      {/* 3D Spline background scene — interactive */}
      <SplineScene url="https://prod.spline.design/lef3qDOiHdOfbags/scene.splinecode" interactive={true} />

      <PageShell>
        <PageIntro
          title="Tech Teams"
          description="Student teams building racecars, satellites, rockets, rovers and autonomous vehicles, and taking them to competitions around the world."
          scrollLabel="Explore the teams"
          targetId="tech-teams"
        >
          {competitionTeams.length > 0 && (
            <a
              href="#competition-teams"
              className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-violet-400/30 px-5 py-2.5 text-sm font-medium text-violet-100 transition-colors hover:border-violet-400/60 hover:bg-violet-500/10 hover:text-white"
            >
              Competition teams
              <ArrowRightIcon className="h-4 w-4 rotate-90" />
            </a>
          )}
        </PageIntro>

        <div id="tech-teams" className="scroll-mt-28">
          {loading && <LoadingState label="Loading tech teams" />}
          {error && <ErrorState title="Couldn't load tech teams" message={error} />}
          {!loading && !error && bodies.length === 0 && <EmptyState>No tech teams yet.</EmptyState>}

          {!loading && !error && bodies.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bodies.map((body) => (
                <BodyCard key={body.id} body={body} link={getBodyLink(body)} />
              ))}
            </div>
          )}
        </div>

        {competitionTeams.length > 0 && (
          <section id="competition-teams" className="mt-28 scroll-mt-28">
            <SectionHeader
              title="Competition teams"
              description="Year-round squads launched under ITC to compete at the national and international level, backed with resources, registration and travel funding. Each team recruits through the club that shares its focus."
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {competitionTeams.map((team) => (
                <CompetitionTeamCard key={team.id} team={team} />
              ))}
            </div>
          </section>
        )}
      </PageShell>
      <Footer />
    </main>
  );
}
