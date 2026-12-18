"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSuitTransition } from "@/components/SuitTransitionProvider";
import { SiGithub } from "react-icons/si";
import { FaLinkedin, FaEnvelope, FaBars, FaTimes } from "react-icons/fa";

interface NavbarProps {
  onReplayIntro?: () => void;
  onNavigateScene?: (index: number) => void;
  activeSectorIndex?: number;
}

const ROUTE_NAV_AREAS = [
  { name: "Home", path: "/", sectorIndex: 0, tag: "OVERVIEW & PORTFOLIO", subtle: false },
  { name: "All Projects", path: "/projects", sectorIndex: null, tag: "FULL PROJECT ARCHIVE", subtle: false },
  { name: "About", path: "/about", sectorIndex: null, tag: "3D HOLOGRAM & BIO", subtle: false },
  { name: "Lounge", path: "/relax", sectorIndex: null, tag: "AMBIENT LOUNGE & AUDIO", subtle: true },
];

const CONTACT_NAV_AREA = {
  name: "Contact",
  path: "/?sector=4",
  sectorIndex: 4,
  tag: "DIRECT EMAIL & LINKS",
  subtle: false,
};

const NAV_AREAS = [...ROUTE_NAV_AREAS, CONTACT_NAV_AREA];

export default function Navbar({
  onReplayIntro,
  onNavigateScene,
  activeSectorIndex = 0,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tappedTab, setTappedTab] = useState<string | null>(null);
  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const tappedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { navigateWithTransition } = useSuitTransition();

  // Navbar remains consistently anchored at the top of the viewport across all routes
  const barTransform = "translate3d(0, 0, 0)";
  const barTransition = "none";

  // Proactively prefetch all cockpit tabs so switching routes is instant
  useEffect(() => {
    NAV_AREAS.forEach((area) => {
      if (area.path !== pathname) {
        router.prefetch(area.path);
      }
    });
  }, [pathname, router]);

  // Sync mobile drawer open state to <html> for gesture pausing + Escape key close + mutual exclusion
  useEffect(() => {
    document.documentElement.dataset.navMenuOpen = mobileMenuOpen ? "true" : "false";
    if (mobileMenuOpen) {
      window.dispatchEvent(
        new CustomEvent("sam:close-overlays", { detail: { source: "nav" } })
      );
    }
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleCloseOverlays = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string }>).detail;
      if (detail?.source !== "nav") {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("sam:close-overlays", handleCloseOverlays);
    return () => {
      window.removeEventListener("sam:close-overlays", handleCloseOverlays);
      delete document.documentElement.dataset.navMenuOpen;
      if (tappedTimerRef.current) clearTimeout(tappedTimerRef.current);
    };
  }, []);

  const triggerTabNavigation = (
    e: React.MouseEvent,
    area: (typeof NAV_AREAS)[number]
  ) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    setTappedTab(area.name);
    if (tappedTimerRef.current) clearTimeout(tappedTimerRef.current);
    tappedTimerRef.current = setTimeout(() => setTappedTab(null), 240);

    if (pathname === "/" && area.sectorIndex !== null && onNavigateScene) {
      onNavigateScene(area.sectorIndex);
      return;
    }

    if (area.path !== pathname) {
      navigateWithTransition(area.path);
    }
  };

  const handleReplayClick = () => {
    setMobileMenuOpen(false);
    if (onReplayIntro) {
      onReplayIntro();
    } else {
      router.push("/?replay=true");
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      {/* Skip to Main Content Link (Keyboard Accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:pointer-events-auto focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-md focus:bg-teal-400 focus:text-neutral-950 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:tracking-wider focus:shadow-lg"
      >
        Skip to main content
      </a>
      {/* Smooth Curved Blue-Green Visor Arcs with Thin Solid Orange Filaments (Desktop, top-anchored) */}
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="hidden md:block fixed top-0 left-0 w-full h-[84px] pointer-events-none"
      >
        <path
          d="M 0 26 C 90 26, 130 62, 220 62"
          fill="none"
          stroke="rgba(94,234,212,0.45)"
          strokeWidth="1.4"
        />
        <path
          d="M 1440 26 C 1350 26, 1310 62, 1220 62"
          fill="none"
          stroke="rgba(94,234,212,0.45)"
          strokeWidth="1.4"
        />
        <path
          d="M 16 33 C 92 33, 132 67, 204 67"
          fill="none"
          stroke="rgba(251,146,60,0.52)"
          strokeWidth="0.85"
        />
        <circle cx="204" cy="67" r="2" fill="rgba(251,146,60,0.85)" />
        <path
          d="M 1424 33 C 1348 33, 1308 67, 1236 67"
          fill="none"
          stroke="rgba(251,146,60,0.52)"
          strokeWidth="0.85"
        />
        <circle cx="1236" cy="67" r="2" fill="rgba(251,146,60,0.85)" />
        <path
          d="M 540 71 Q 720 78 900 71"
          fill="none"
          stroke="rgba(251,146,60,0.48)"
          strokeWidth="0.85"
        />
      </svg>

      {/* Full-screen dimmed backdrop behind mobile drawer */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => {
            setMobileMenuOpen(false);
            toggleBtnRef.current?.focus();
          }}
          className="fixed inset-0 z-0 bg-black/65 backdrop-blur-[2px] lg:hidden pointer-events-auto"
        />
      )}

      {/* Single Persistent Top-Anchored Blue-Green Holographic Visor Bar */}
      <div
        className="pointer-events-auto relative z-10 mx-auto w-full md:w-[min(90vw,1020px)]"
        style={{
          transform: barTransform,
          transition: barTransition,
          backfaceVisibility: "hidden",
        }}
      >
        <div className="relative bg-[#0d3538]/55 border-x border-teal-200/45 shadow-[inset_0_0_26px_rgba(94,234,212,0.18),0_6px_26px_rgba(45,212,191,0.16)] backdrop-blur-sm rounded-b-2xl md:rounded-b-[34px] border-b">
          {/* Glowing Edge Highlight + Thin Orange Filament */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-teal-200/85 to-transparent bottom-0" />
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 w-1/4 h-px bg-gradient-to-r from-transparent via-orange-400/75 to-transparent bottom-[3px]" />

          <div className="px-5 sm:px-9 h-14 sm:h-15 flex items-center justify-between gap-3">
            {/* Left Identity Module */}
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (pathname === "/" && onNavigateScene) {
                  onNavigateScene(0);
                } else if (pathname !== "/") {
                  navigateWithTransition("/");
                }
              }}
              className="flex items-center gap-2.5 min-h-[44px] group active:scale-95 transition-transform"
            >
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-teal-200 shadow-[0_0_10px_#99f6e4] animate-pulse"
              />
              <div className="flex flex-col leading-none">
                <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:text-teal-200 transition-colors drop-shadow-[0_0_8px_rgba(94,234,212,0.45)] whitespace-nowrap">
                  Abrar Quadri
                </span>
                <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.18em] text-orange-300/90 mt-0.5 whitespace-nowrap">
                  Software Engineer
                </span>
              </div>
            </Link>

            {/* Center Soft-Pill Route Navigation (4 route-level destinations, Desktop lg+) */}
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1 px-1.5 py-1 rounded-full bg-teal-950/35 border border-teal-200/25 font-mono"
            >
              {ROUTE_NAV_AREAS.map((area) => {
                const isActive =
                  pathname === "/"
                    ? area.sectorIndex === 0 && activeSectorIndex !== 4
                    : area.sectorIndex === null && pathname === area.path;
                const isTapped = tappedTab === area.name;

                return (
                  <Link
                    key={area.name}
                    href={area.path}
                    prefetch
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => triggerTabNavigation(e, area)}
                    className={`relative whitespace-nowrap px-3 lg:px-3.5 py-1.5 text-[11px] uppercase tracking-[0.13em] rounded-full transition-all duration-150 cursor-pointer flex items-center gap-1.5 active:scale-92 ${
                      isTapped
                        ? "scale-92 bg-teal-200/35 border border-white text-white shadow-[0_0_18px_rgba(153,246,228,0.75)]"
                        : isActive
                        ? "bg-teal-300/25 border border-teal-200/75 text-white font-bold shadow-[inset_0_0_14px_rgba(153,246,228,0.3)]"
                        : area.subtle
                        ? "border border-transparent text-teal-100/65 hover:text-white hover:bg-teal-300/12"
                        : "border border-transparent text-teal-100/85 hover:text-white hover:bg-teal-300/12"
                    }`}
                  >
                    <span>{area.name}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 rounded-full bg-orange-400 shadow-[0_0_6px_#fb923c]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Right Direct Contact CTA, Social Links & Mobile Toggle */}
            <div className="flex items-center gap-2 sm:gap-2.5 text-teal-100/90">
              <Link
                href={CONTACT_NAV_AREA.path}
                prefetch
                aria-current={
                  pathname === "/" && activeSectorIndex === 4 ? "page" : undefined
                }
                onClick={(e) => triggerTabNavigation(e, CONTACT_NAV_AREA)}
                className={`hidden lg:inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-1.5 rounded-full font-mono text-[11px] uppercase tracking-[0.13em] transition-all cursor-pointer ${
                  pathname === "/" && activeSectorIndex === 4
                    ? "border border-amber-300/80 bg-amber-400/20 text-amber-100 font-bold shadow-[0_0_14px_rgba(251,191,36,0.28)]"
                    : "border border-amber-300/45 bg-amber-400/10 text-amber-200 hover:border-amber-300 hover:bg-amber-400/20 hover:text-white"
                }`}
              >
                <span>Contact</span>
              </Link>

              <div className="hidden sm:flex items-center gap-0.5 lg:gap-1 border-l border-orange-400/35 pl-2">
                <a
                  href="https://github.com/Abrar-Quadri26710"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center hover:text-white transition-colors"
                  aria-label="GitHub Profile"
                  title="GitHub"
                >
                  <SiGithub aria-hidden="true" size={16} />
                </a>
                <a
                  href="https://www.linkedin.com/in/abrar-quadri-03b946317/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center hover:text-white transition-colors"
                  aria-label="LinkedIn Profile"
                  title="LinkedIn"
                >
                  <FaLinkedin aria-hidden="true" size={16} />
                </a>
                <a
                  href="mailto:mirrowdin@gmail.com"
                  className="inline-flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center hover:text-orange-300 transition-colors"
                  aria-label="Send Email to mirrowdin@gmail.com"
                  title="Email mirrowdin@gmail.com"
                >
                  <FaEnvelope aria-hidden="true" size={16} />
                </a>
              </div>

              {/* Mobile & Tablet Hamburger Toggle Button (44x44px touch target) */}
              <button
                ref={toggleBtnRef}
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden inline-flex items-center justify-center h-11 w-11 text-white hover:text-teal-200 transition-colors cursor-pointer"
                aria-label="Toggle Mobile Menu"
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-drawer"
              >
                {mobileMenuOpen ? (
                  <FaTimes aria-hidden="true" size={18} />
                ) : (
                  <FaBars aria-hidden="true" size={18} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer (Always Opens Downward from Top Bar) */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-drawer"
            className="pointer-events-auto lg:hidden absolute left-0 right-0 top-full border-b border-teal-300/30 bg-[#030b0a]/95 backdrop-blur-xl px-5 py-5 space-y-3.5"
          >
            <div className="text-[10px] font-mono text-teal-400 uppercase tracking-widest pb-2 border-b border-teal-500/20">
              NAVIGATION // SELECT SECTION
            </div>

            <nav aria-label="Mobile navigation" className="flex flex-col gap-2 font-mono">
              {NAV_AREAS.map((area) => {
                let isActive = false;
                if (pathname === "/") {
                  if (area.sectorIndex === 4) {
                    isActive = activeSectorIndex === 4;
                  } else if (area.sectorIndex === 0) {
                    isActive = activeSectorIndex !== 4;
                  }
                } else if (area.sectorIndex === null) {
                  isActive = pathname === area.path;
                }

                return (
                  <Link
                    key={area.name}
                    href={area.path}
                    prefetch
                    aria-current={isActive ? "page" : undefined}
                    onClick={(e) => triggerTabNavigation(e, area)}
                    className={`flex items-center justify-between min-h-[44px] px-3 py-2.5 border text-left transition-all active:scale-95 cursor-pointer ${
                      isActive
                        ? "border-teal-400 bg-teal-950/40 text-teal-300 font-bold"
                        : "border-neutral-800 bg-neutral-900/30 text-neutral-300 hover:border-neutral-600"
                    }`}
                  >
                    <div>
                      <div className="text-xs uppercase tracking-wider">{area.name}</div>
                      <div className="text-[10px] text-neutral-400">{area.tag}</div>
                    </div>
                    {isActive && <span className="text-[10px] text-teal-400 font-bold">ACTIVE</span>}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-neutral-800 flex items-center justify-between">
              <button
                type="button"
                onClick={handleReplayClick}
                className="min-h-[44px] px-3.5 py-2 text-xs font-mono uppercase text-teal-300 border border-teal-800 cursor-pointer"
              >
                Replay Intro
              </button>
              <div className="flex items-center gap-1 text-neutral-300">
                <a
                  href="https://github.com/Abrar-Quadri26710"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center hover:text-white"
                  aria-label="GitHub"
                >
                  <SiGithub aria-hidden="true" size={18} />
                </a>
                <a
                  href="https://www.linkedin.com/in/abrar-quadri-03b946317/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center hover:text-white"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin aria-hidden="true" size={18} />
                </a>
                <a
                  href="mailto:mirrowdin@gmail.com"
                  className="inline-flex h-11 w-11 items-center justify-center hover:text-white"
                  aria-label="Email mirrowdin@gmail.com"
                >
                  <FaEnvelope aria-hidden="true" size={18} />
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
