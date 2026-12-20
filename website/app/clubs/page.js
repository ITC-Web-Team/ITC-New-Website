
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Navbar from '../components/navbar';
import Footer from '../components/footer';
import Intro from '../components/Club_Comps/intro';
import Krittika from '../components/Club_Comps/Krittika';
import Aeromodelling from '../components/Club_Comps/Aeromoddelling';
import WnCC from '../components/Club_Comps/WnCC';
import Mnp from '../components/Club_Comps/Mnp';
import Csec from '../components/Club_Comps/Csec';
import Biox from '../components/Club_Comps/Biox';
import Erc from '../components/Club_Comps/Erc';
import Tl from '../components/Club_Comps/Tl';
import Energy from '../components/Club_Comps/Energy';
import Chemetl from '../components/Club_Comps/Chemetl';
import Quant from '../components/Club_Comps/Quant';
import { fetchBodies, getBodyLink } from '@/lib/api';
import { preloadSplineScenes } from '@/lib/splinePreload';
import { SectionHeader, LoadingState, EmptyState, BodyCard, ArrowUpRightIcon } from '../components/ui';
import ClubDetails from '../components/ClubDetails';

const CLUB_SPLINE = {
  Intro: 'https://prod.spline.design/2vNrWv1hlkDFdsiW/scene.splinecode',
  Krittika: 'https://prod.spline.design/vhWTM0J5b9R4G5Dn/scene.splinecode',
  WNCC: 'https://prod.spline.design/BI-mcBhItOMri26t/scene.splinecode',
  WnCC: 'https://prod.spline.design/BI-mcBhItOMri26t/scene.splinecode',
  MnP: 'https://prod.spline.design/xmriJwzNGyh9YIXi/scene.splinecode',
  Mnp: 'https://prod.spline.design/xmriJwzNGyh9YIXi/scene.splinecode',
  CSEC: 'https://prod.spline.design/PUgW0zr7D6hSOTbL/scene.splinecode',
  Csec: 'https://prod.spline.design/PUgW0zr7D6hSOTbL/scene.splinecode',
  BioX: 'https://prod.spline.design/BPQWXGJSsM-eExXQ/scene.splinecode',
  Biox: 'https://prod.spline.design/BPQWXGJSsM-eExXQ/scene.splinecode',
  ERC: 'https://prod.spline.design/emaIyFBXhsBa3YGI/scene.splinecode',
  Erc: 'https://prod.spline.design/emaIyFBXhsBa3YGI/scene.splinecode',
  'Tinkerers Lab': 'https://prod.spline.design/AAEIPDFSVVUR9RpY/scene.splinecode',
  TL: 'https://prod.spline.design/AAEIPDFSVVUR9RpY/scene.splinecode',
  Tl: 'https://prod.spline.design/AAEIPDFSVVUR9RpY/scene.splinecode',
  'Energy Club': 'https://prod.spline.design/1kxdvBqKD-xqx4GS/scene.splinecode',
  Energy: 'https://prod.spline.design/1kxdvBqKD-xqx4GS/scene.splinecode',
  ChemETL: 'https://prod.spline.design/OxLHXGyVJ5nd07Wn/scene.splinecode',
  Chemetl: 'https://prod.spline.design/OxLHXGyVJ5nd07Wn/scene.splinecode',
  'Quant Club': 'https://prod.spline.design/famZuWYiG2zvy9UF/scene.splinecode',
  Quant: 'https://prod.spline.design/famZuWYiG2zvy9UF/scene.splinecode',
  Aeromodelling: 'https://prod.spline.design/ahCadaPjlOYB-Deh/scene.splinecode',
};

// Large scene files that take longest to download — preloaded early on the
// clubs page so they're ready before the user reaches them.
const HEAVY_SCENES = [CLUB_SPLINE.Krittika, CLUB_SPLINE.CSEC, CLUB_SPLINE.BioX];

const CLUB_COMPONENTS = [
  { key: 'krittika', Component: Krittika, fallbackName: 'Krittika' },
  { key: 'wncc', Component: WnCC, fallbackName: 'WNCC' },
  { key: 'mnp', Component: Mnp, fallbackName: 'MnP' },
  { key: 'csec', Component: Csec, fallbackName: 'CSEC' },
  { key: 'biox', Component: Biox, fallbackName: 'BioX' },
  { key: 'erc', Component: Erc, fallbackName: 'ERC' },
  { key: 'tinkerers', Component: Tl, fallbackName: 'Tinkerers Lab' },
  { key: 'energy', Component: Energy, fallbackName: 'Energy Club' },
  { key: 'chemetl', Component: Chemetl, fallbackName: 'ChemETL' },
  { key: 'quant', Component: Quant, fallbackName: 'Quant Club' },
  { key: 'aeromodelling', Component: Aeromodelling, fallbackName: 'Aeromodelling' },
];

function matchComponent(body) {
  const name = (body.name || '').toLowerCase();
  return CLUB_COMPONENTS.find(({ key }) => name.includes(key)) || null;
}

function buildClubEntry({ Component, fallbackName, body }) {
  const name = body?.name || fallbackName;

  return {
    Component,
    clubName: name,
    body: body || null,
    description: body?.description || body?.about || '',
    websiteUrl: body?.website || null,
    instagramHandle: body?.instagram || null,
    linkedinUrl: body?.linkedin || null,
    splineScene: CLUB_SPLINE[name] || CLUB_SPLINE[fallbackName] || '',
  };
}

export default function ClubsPage() {
  const [clubs, setClubs] = useState([
    {
      Component: Intro,
      clubName: 'Intro',
      description: '',
      websiteUrl: null,
      instagramHandle: null,
      linkedinUrl: null,
      splineScene: CLUB_SPLINE.Intro,
    },
  ]);

  const [allClubs, setAllClubs] = useState([]);
  const [clubsLoading, setClubsLoading] = useState(true);

  const [activeIndex, setActiveIndex] = useState(0);
  const [detailsBody, setDetailsBody] = useState(null);
  const closeDetails = useCallback(() => setDetailsBody(null), []);
  const touchStartX = useRef(null);
  const wheelLock = useRef(false);

  // Fetch club information from the backend.
  useEffect(() => {
    let cancelled = false;

    fetchBodies(0)
      .then((data) => {
        if (cancelled) return;

        const bodies = Array.isArray(data)
          ? data
          : data?.results || [];

        setAllClubs(bodies);
        setClubsLoading(false);

        const ordered = CLUB_COMPONENTS.map((cfg) => {
          const body = bodies.find(
            (item) => matchComponent(item)?.key === cfg.key
          );

          return buildClubEntry({ ...cfg, body });
        });

        setClubs((previous) => [previous[0], ...ordered]);
      })
      .catch((error) => {
        console.error('Failed to fetch clubs:', error);
        if (!cancelled) setClubsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const totalClubs = clubs.length;

  const goTo = (index) => {
    setActiveIndex(Math.max(0, Math.min(index, totalClubs - 1)));
  };

  const nextClub = () => goTo(activeIndex + 1);
  const previousClub = () => goTo(activeIndex - 1);

  // Keyboard navigation.
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'ArrowRight') {
        setActiveIndex((index) => Math.min(index + 1, totalClubs - 1));
      }

      if (event.key === 'ArrowLeft') {
        setActiveIndex((index) => Math.max(index - 1, 0));
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [totalClubs]);

  // Swipe and horizontal trackpad navigation.
  const handleTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return;

    const distance =
      touchStartX.current - event.changedTouches[0].clientX;

    if (Math.abs(distance) > 60) {
      if (distance > 0) nextClub();
      else previousClub();
    }

    touchStartX.current = null;
  };

  // Only horizontal trackpad gestures change slides; vertical scrolling does not.
  const handleWheel = (event) => {
    const isHorizontalSwipe = Math.abs(event.deltaX) > Math.abs(event.deltaY);

    if (!isHorizontalSwipe || Math.abs(event.deltaX) < 35 || wheelLock.current) return;

    if (
      (event.deltaX > 0 && activeIndex === totalClubs - 1) ||
      (event.deltaX < 0 && activeIndex === 0)
    ) {
      return;
    }

    event.preventDefault();

    wheelLock.current = true;

    if (event.deltaX > 0) nextClub();
    else previousClub();

    // Allow another wheel gesture after the transition begins.
    setTimeout(() => {
      wheelLock.current = false;
    }, 700);
  };

  // Download the upcoming slides' 3D scenes in the background, so they open
  // without a loading wait when the user moves to them. The next slide comes
  // first, then the heaviest scenes, then the remaining nearby slides.
  useEffect(() => {
    const timer = setTimeout(() => {
      const nearby = [activeIndex + 1, activeIndex + 2, activeIndex - 1]
        .filter((i) => i >= 0 && i < clubs.length)
        .map((i) => clubs[i].splineScene);
      preloadSplineScenes([nearby[0], ...HEAVY_SCENES, ...nearby.slice(1)]);
    }, 1500);
    return () => clearTimeout(timer);
  }, [activeIndex, clubs]);

  const clubSections = useMemo(
    () =>
      clubs.map((club, index) => ({
        ...club,
        isVisible: index === activeIndex,
        mountScene: index === activeIndex,
      })),
    [clubs, activeIndex]
  );

  return (
    <main className="relative overflow-x-hidden bg-black text-white">
      <Navbar />

      {/* Horizontal club carousel */}
      <section
        className="relative w-full overflow-hidden"
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="flex w-full"
          style={{
            transform: `translateX(-${activeIndex * 100}%)`,
            transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
          }}
        >
          {clubSections.map((club, index) => {
            const ClubComponent = club.Component;

            return (
              <div
                key={club.clubName}
                className="relative w-full shrink-0"
                aria-hidden={index !== activeIndex}
              >
                <ClubComponent
                  isVisible={club.isVisible}
                  clubName={club.clubName}
                  description={club.description}
                  websiteUrl={club.websiteUrl}
                  instagramHandle={club.instagramHandle}
                  linkedinUrl={club.linkedinUrl}
                  splineScene={club.splineScene}
                  mountScene={club.mountScene}
                />
              </div>
            );
          })}
        </div>

        {/* Edge zones: a thin bar marks each side; hovering anywhere along the
            edge reveals the arrow, and the whole strip is clickable. */}
        <EdgeNav side="left" label="Previous club" onClick={previousClub} disabled={activeIndex === 0} />
        <EdgeNav side="right" label="Next club" onClick={nextClub} disabled={activeIndex === totalClubs - 1} />

        {/* View details for the club on screen */}
        {clubs[activeIndex]?.body && (
          <button
            type="button"
            onClick={() => setDetailsBody(clubs[activeIndex].body)}
            className="absolute bottom-16 right-6 z-40 inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-black/60 px-4 py-2 text-sm font-medium text-white backdrop-blur transition-colors hover:border-violet-300/60 hover:bg-black/80 sm:bottom-5 sm:right-20"
          >
            View details
            <ArrowUpRightIcon className="h-4 w-4" />
          </button>
        )}

        {/* Slide indicator with position counter */}
        <div className="absolute bottom-5 left-1/2 z-40 flex max-w-[85%] -translate-x-1/2 items-center justify-center gap-2">
          {clubs.map((club, index) => (
            <button
              key={club.clubName}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Go to ${club.clubName}`}
              aria-current={index === activeIndex ? 'step' : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? 'w-6 bg-white'
                  : 'w-2 bg-white/35 hover:bg-white/70'
              }`}
            />
          ))}
          <span className="ml-2 text-xs tabular-nums text-violet-100/70">
            {activeIndex + 1} / {totalClubs}
          </span>
        </div>
      </section>

      {/* All clubs together, loaded from the backend */}
      <section className="relative z-10 bg-black">
        <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:px-10">
          <SectionHeader
            title="All clubs"
            description="Every club under the Institute Technical Council, at a glance."
          />

          {clubsLoading && <LoadingState label="Loading clubs" />}

          {!clubsLoading && allClubs.length === 0 && <EmptyState>No clubs found.</EmptyState>}

          {allClubs.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {allClubs.map((body) => (
                <BodyCard
                  key={body.id}
                  body={body}
                  footer={
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setDetailsBody(body)}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-300 transition-colors hover:text-violet-100"
                      >
                        View details
                        <ArrowUpRightIcon className="h-4 w-4" />
                      </button>
                      {getBodyLink(body) && (
                        <a href={getBodyLink(body)} target="_blank" rel="noopener noreferrer" className="text-xs text-violet-200/50 transition-colors hover:text-violet-100">
                          Website
                        </a>
                      )}
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <ClubDetails body={detailsBody} onClose={closeDetails} />

      <Footer />
    </main>
  );
}

function EdgeNav({ side, label, onClick, disabled }) {
  const left = side === 'left';
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={`group/edge absolute bottom-16 top-0 z-40 flex w-24 items-center disabled:pointer-events-none disabled:opacity-0 sm:w-28 ${
        left ? 'left-0 justify-start pl-4' : 'right-0 justify-end pr-4'
      }`}
    >
      {/* Soft gradient that fades in along the edge on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/edge:opacity-100 group-focus-visible/edge:opacity-100 ${
          left
            ? 'bg-gradient-to-r from-violet-950/60 via-violet-950/20 to-transparent'
            : 'bg-gradient-to-l from-violet-950/60 via-violet-950/20 to-transparent'
        }`}
      />

      {/* Always-visible vertical marker on the edge */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-1/2 h-16 w-1 -translate-y-1/2 rounded-full bg-violet-200/45 transition-all duration-300 group-hover/edge:h-24 group-hover/edge:bg-violet-300/70 ${
          left ? 'left-2' : 'right-2'
        }`}
      />

      {/* Arrow slides out from the edge on hover */}
      <span
        aria-hidden="true"
        className={`relative flex h-12 w-12 items-center justify-center rounded-full border border-violet-300/30 bg-[#110a1f]/80 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover/edge:translate-x-0 group-hover/edge:opacity-100 group-focus-visible/edge:translate-x-0 group-focus-visible/edge:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:opacity-100 ${
          left ? '-translate-x-3' : 'translate-x-3'
        }`}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d={left ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6'} />
        </svg>
      </span>
    </button>
  );
}
