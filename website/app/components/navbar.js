'use client';

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false); // opened with the menu button (touch / click)
  const [hovered, setHovered] = useState(false); // pointer is on or near the bar
  const closeTimer = useRef(null);
  const pathname = usePathname();
  const open = isOpen || hovered;

  // Open at once on hover, but wait a moment before closing so a slip of the
  // pointer off the edge (or a diagonal move to a link) doesn't shut the bar.
  const onEnter = () => {
    clearTimeout(closeTimer.current);
    setHovered(true);
  };
  const onLeave = () => {
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setHovered(false), 500);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const links = [
    { label: "Home", href: "/" },
    { label: "Clubs", href: "/clubs" },
    { label: "Tech Teams", href: "/techteams" },
    { label: "Events", href: "/events" },
    { label: "Team", href: "/team" },
    { label: "Portals", href: "/portals" },
    { label: "Achievements", href: "/achievements" },
    { label: "Hall of Fame", href: "/halloffame" },
  ];

  return (
    <header>
      {/* Logo — sits at the top of the page and scrolls away with it */}
      <div className="pointer-events-none absolute inset-x-5 top-5 z-50 sm:inset-x-8 sm:top-6">
        <div className="mx-auto max-w-7xl">
        <Link href="/" aria-label="ITC Home" className="pointer-events-auto inline-block">
          <Image
            src="/itc-logo.png"
            alt="ITC Logo"
            width={110}
            height={110}
            priority
            className="transition-opacity hover:opacity-75"
          />
        </Link>
        </div>
      </div>

        {/* Expanding pill nav — stays pinned to the top-right corner */}
        <nav
          className="fixed right-4 top-5 z-50 sm:right-5 sm:top-6"
          aria-label="Main navigation"
          onPointerEnter={onEnter}
          onPointerLeave={onLeave}
        >
          {/* Invisible margin around the bar: much larger while it is open, so it is easy to stay on */}
          <span
            aria-hidden="true"
            className={`absolute transition-[inset] duration-300 ${open ? "-inset-x-8 -bottom-10 -top-6" : "-inset-2"}`}
          />
          {/*
            Collapsed → rounded pill, just shows the menu icon
            Expanded  → wide bar, shows all links + CONTACT, icon fades out
          */}
          <div className={`relative flex h-16 w-16 items-center justify-end overflow-hidden rounded-full border border-violet-400/25 bg-[#110a1f]/85 backdrop-blur-xl shadow-[0_8px_30px_rgba(10,4,24,0.6)] transition-[width,border-radius,box-shadow] duration-500 ease-[cubic-bezier(.4,0,.2,1)] ${open ? "w-[min(94vw,68rem)] rounded-2xl" : ""}`}>

            {/* Links — slide in with slight delay */}
            <div id="primary-navigation-links" className={`flex h-full w-full items-center gap-1 pl-5 pr-[4.5rem] opacity-0 transition-opacity duration-200 ${open ? "opacity-100 delay-100" : "pointer-events-none"}`}>
              {links.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={`whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-medium transition-colors duration-150 ${
                    pathname === link.href
                      ? "bg-violet-500/20 text-white"
                      : "text-violet-100/65 hover:bg-violet-500/15 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}

              {/* Divider */}
              <div className="mx-2 h-5 w-px shrink-0 bg-violet-300/20" />

              <Link
                href="/contact"
                onClick={() => setIsOpen(false)}
                className="shrink-0 whitespace-nowrap rounded-full bg-violet-600 px-5 py-2 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-violet-500"
              >
                Contact
              </Link>
            </div>

            {/* Menu toggle stays visible so it can open and close the navigation */}
            <button
              type="button"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="primary-navigation-links"
              onClick={() => setIsOpen((open) => !open)}
              className="absolute right-2.5 z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-[opacity,transform] duration-300"
            >
              {isOpen ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-violet-100">
                  <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg
                  width="22"
                  height="16"
                  viewBox="0 0 22 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-violet-100"
                >
                  <rect width="22" height="2.2" rx="1.1" fill="currentColor" />
                  <rect y="6.9" width="16" height="2.2" rx="1.1" fill="currentColor" opacity="0.7" />
                  <rect y="13.8" width="10" height="2.2" rx="1.1" fill="currentColor" opacity="0.45" />
                </svg>
              )}
            </button>

          </div>
        </nav>
    </header>
  );
}
