"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BitText from "@/components/BitText";
import TechBitNode from "@/components/TechBitNode";
import { useSuitTransition } from "@/components/SuitTransitionProvider";
import { PLANET_MISSIONS } from "@/lib/missionData";
import {
  SiGithub,
  SiReact,
  SiNextdotjs,
  SiTypescript,
  SiTailwindcss,
  SiPhp,
  SiMysql,
  SiSqlite,
  SiLinux,
  SiPrisma,
} from "react-icons/si";
import {
  FaArrowRight,
  FaShieldAlt,
  FaNetworkWired,
  FaVideo,
  FaExternalLinkAlt,
  FaLinkedinIn,
  FaCopy,
  FaCheck,
} from "react-icons/fa";
import { TbBrandCSharp } from "react-icons/tb";

export interface MissionDossierProps {
  activePlanetIndex: number;
  isFlying: boolean;
  cinemaMode: boolean;
  activeProjectTab: number;
  onSelectProjectTab: (idx: number) => void;
  onNavigatePlanet: (idx: number) => void;
}

const PROJECT_TABS = [
  { num: "01", label: "Bubbles", tag: "SHOWCASE" },
  { num: "02", label: "MidOS", tag: "C# .NET" },
  { num: "03", label: "Storefront", tag: "PHP / SQL" },
] as const;

export default function MissionDossier({
  activePlanetIndex,
  isFlying,
  cinemaMode,
  activeProjectTab,
  onSelectProjectTab,
  onNavigatePlanet,
}: MissionDossierProps) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const { navigateWithTransition } = useSuitTransition();
  const safeIndex = Math.max(0, Math.min(PLANET_MISSIONS.length - 1, activePlanetIndex));
  const current = PLANET_MISSIONS[safeIndex];
  const isVisible = !isFlying && !cinemaMode;

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [activePlanetIndex]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    let succeeded = false;
    try {
      await navigator.clipboard.writeText("mirrowdin@gmail.com");
      succeeded = true;
    } catch {
      const textarea = document.createElement("textarea");
      try {
        textarea.value = "mirrowdin@gmail.com";
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        succeeded = document.execCommand("copy");
      } catch {
        succeeded = false;
      } finally {
        if (document.body.contains(textarea)) {
          document.body.removeChild(textarea);
        }
      }
    }

    setCopyStatus(succeeded ? "copied" : "failed");
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyStatus("idle"), 2500);
  };

  // Asymmetric movie framing per planet hudAlignment
  const overlayAlignmentClasses =
    current.hudAlignment === "left"
      ? "items-center justify-center lg:justify-start pt-[72px] sm:pt-24 pb-[84px] sm:pb-20"
      : current.hudAlignment === "right"
      ? "items-center justify-center lg:justify-end pt-[72px] sm:pt-24 pb-[84px] sm:pb-20"
      : "items-center justify-center pt-[72px] sm:pt-24 pb-[84px] sm:pb-20";

  // Max width per planet dossier + right-rail clearance when right-aligned
  const dossierWidthClasses =
    safeIndex === 2
      ? "w-full max-w-[600px]"
      : safeIndex === 3
      ? "w-full max-w-[620px] lg:mr-40 xl:mr-44"
      : current.hudAlignment === "right"
      ? "w-full max-w-[560px] lg:mr-40 xl:mr-44"
      : current.hudAlignment === "center"
      ? "w-full max-w-[640px]"
      : "w-full max-w-[560px]";

  // Smooth flight choreography transition classes (crisp — no blur haze)
  const visibilityClasses = isVisible
    ? "visible opacity-100 scale-100 translate-y-0 pointer-events-auto duration-500"
    : "invisible opacity-0 scale-95 translate-y-2 pointer-events-none duration-300";

  return (
    <div
      className={`fixed inset-0 z-20 pointer-events-none flex px-4 sm:px-8 lg:px-14 ${overlayAlignmentClasses}`}
    >
      <div
        ref={scrollContainerRef}
        aria-hidden={!isVisible}
        inert={!isVisible ? true : undefined}
        className={`${dossierWidthClasses} pb-3 max-h-full overflow-y-auto holo-scrollbar transition-all ease-out will-change-[transform,opacity] select-text ${visibilityClasses}`}
      >
        {/* Persistent accessible H1 on sections 02-05 */}
        {safeIndex !== 0 && (
          <h1 className="sr-only">
            Abrar Quadri — Software Engineer Portfolio ({current.title})
          </h1>
        )}

        {/* ================================================================= */}
        {/* SECTION 0: OVERVIEW                                               */}
        {/* ================================================================= */}
        {safeIndex === 0 && (
          <div className="space-y-3 sm:space-y-4">
            {/* Hero Header Block (Crisp Readability Scrim, No Blurry Haze) */}
            <div className="relative space-y-1.5 sm:space-y-2.5 rounded-xl bg-gradient-to-r from-[#020706]/82 via-[#020706]/55 to-transparent px-3 py-2 sm:-mx-3">
              {/* Status Pill */}
              <div className="relative inline-flex items-center gap-2 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-teal-400/40 bg-[#030908]/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),0_4px_14px_rgba(0,0,0,0.55)]">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse shrink-0"
                />
                <span className="text-[11px] font-mono uppercase tracking-[0.08em] sm:tracking-[0.16em] text-teal-300 font-medium whitespace-nowrap">
                  <span className="sm:hidden">B.S. CS · Open to SWE Roles</span>
                  <span className="hidden sm:inline">B.S. Computer Science · Open to SWE Roles</span>
                </span>
              </div>

              {/* Massive Glass-Carved Hero Name */}
              <div className="relative overflow-hidden py-0.5 glass-sheen rounded-xl">
                <h1 className="text-4xl sm:text-5xl xl:text-6xl font-extrabold tracking-tight uppercase leading-none font-sans glass-hero-text">
                  ABRAR QUADRI
                </h1>
              </div>

              {/* Subtitle */}
              <div className="relative flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-mono tracking-[0.06em] sm:tracking-[0.12em] uppercase text-neutral-200">
                <span className="font-medium text-teal-200">
                  Full-Stack · Networking &amp; Cybersecurity
                </span>
              </div>
            </div>

            {/* Crisp Obsidian Glass Brief Card */}
            <div
              className="relative bg-[#030908]/86 backdrop-blur-sm border border-white/12 border-l-2 rounded-lg p-3.5 sm:p-5 space-y-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.65)]"
              style={{ borderLeftColor: current.accentHex }}
            >
              {/* Top Accent Hairline */}
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-px opacity-60 pointer-events-none"
                style={{
                  background: `linear-gradient(90deg, ${current.accentHex}, #fbbf24 55%, transparent)`,
                }}
              />

              <h2 className="text-sm sm:text-lg font-semibold tracking-tight text-white leading-snug">
                <BitText
                  text="Engineering reliable software from interactive UIs down to system boundaries."
                  active={isVisible && safeIndex === 0}
                  delay={80}
                  isHeading
                />
              </h2>

              <p className="text-[13px] sm:text-sm text-neutral-200/95 leading-relaxed">
                I build full-stack web platforms, normalized relational backends, and low-level
                runtime systems—treating server invariants, network protocols, and security as
                first-class constraints.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigatePlanet(2)}
                  className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] lg:min-h-0 px-3.5 py-2.5 lg:px-4 lg:py-2 border border-transparent bg-gradient-to-r from-teal-400 via-emerald-300 to-amber-300 text-neutral-950 font-bold font-mono text-[11px] sm:text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_22px_rgba(45,212,191,0.35)] transition-all cursor-pointer rounded-sm"
                >
                  <span>Featured Projects</span>
                  <FaArrowRight aria-hidden="true" size={10} />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigatePlanet(1)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:px-4 lg:py-2 border border-white/15 bg-white/[0.04] backdrop-blur-md text-neutral-200 font-mono text-[11px] sm:text-xs uppercase tracking-wider hover:bg-white/[0.09] hover:border-teal-400/50 hover:text-white transition-all rounded-sm cursor-pointer"
                >
                  <span>Systems &amp; Security</span>
                </button>
                <a
                  href="https://github.com/Abrar-Quadri26710"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2.5 lg:px-3.5 lg:py-2 border border-white/10 bg-black/40 text-neutral-200 hover:text-white hover:border-amber-300/50 font-mono text-[11px] sm:text-xs uppercase tracking-wider transition-colors rounded-sm"
                >
                  <SiGithub aria-hidden="true" size={13} />
                  <span>GitHub</span>
                </a>
              </div>

              {/* Compact Verifiable Build Proof Strip */}
              <div className="border-t border-white/10 pt-2.5 grid grid-cols-3 gap-2 text-[11px] font-mono">
                <button
                  type="button"
                  onClick={() => {
                    onSelectProjectTab(0);
                    onNavigatePlanet(2);
                  }}
                  className="text-left group cursor-pointer rounded-sm py-1 lg:py-0 min-h-[44px] lg:min-h-0 flex flex-col justify-center"
                >
                  <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                    Flagship
                  </span>
                  <span className="text-teal-300 font-medium group-hover:text-amber-300 group-hover:underline transition-colors">
                    Bubbles
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectProjectTab(1);
                    onNavigatePlanet(2);
                  }}
                  className="text-left group cursor-pointer rounded-sm py-1 lg:py-0 min-h-[44px] lg:min-h-0 flex flex-col justify-center"
                >
                  <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                    Systems OS
                  </span>
                  <span className="text-sky-300 font-medium group-hover:text-amber-300 group-hover:underline transition-colors">
                    MidOS (.NET)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSelectProjectTab(2);
                    onNavigatePlanet(2);
                  }}
                  className="text-left group cursor-pointer rounded-sm py-1 lg:py-0 min-h-[44px] lg:min-h-0 flex flex-col justify-center"
                >
                  <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                    Web / SQL
                  </span>
                  <span className="text-emerald-300 font-medium group-hover:text-amber-300 group-hover:underline transition-colors">
                    Storefront
                  </span>
                </button>
              </div>
            </div>

            {/* Responsive Navigation Cue */}
            <div className="flex items-center justify-center lg:justify-start gap-1.5 pt-0.5 text-[11px] font-mono text-teal-300/85 uppercase tracking-[0.12em]">
              <span className="lg:hidden">Swipe or tap arrows below to explore ↓</span>
              <span className="hidden lg:inline">Scroll or press ↑↓ to explore sections</span>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* PLANET 1: AEGIS-02 // SYSTEMS & SECURITY                          */}
        {/* ================================================================= */}
        {safeIndex === 1 && (
          <div
            className="relative bg-[#030908]/86 backdrop-blur-md border border-white/10 border-l-2 rounded-lg p-3.5 sm:p-5 space-y-3 sm:space-y-3.5 shadow-[0_16px_44px_rgba(0,0,0,0.6)]"
            style={{ borderLeftColor: current.accentHex }}
          >
            {/* Top Glowing Accent Hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-px opacity-65 pointer-events-none"
              style={{
                background: `linear-gradient(90deg, ${current.accentHex}, #2dd4bf 60%, transparent)`,
              }}
            />

            {/* Header Rail */}
            <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] text-green-400">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80] animate-pulse shrink-0"
                />
                <span>02 // SYSTEMS &amp; SECURITY</span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-300/85">
                Architecture &amp; Defense
              </span>
            </div>

            {/* Heading */}
            <h2 className="text-sm sm:text-xl font-bold tracking-tight text-white leading-snug">
              <BitText
                text="Full-stack engineering grounded in systems and security."
                active={isVisible && safeIndex === 1}
                delay={120}
                isHeading
              />
            </h2>

            {/* Mobile Concise Narrative */}
            <p className="sm:hidden text-neutral-300 text-xs leading-relaxed">
              In{" "}
              <button
                type="button"
                onClick={() => {
                  onSelectProjectTab(0);
                  onNavigatePlanet(2);
                }}
                className="text-teal-200 font-medium underline decoration-teal-400/50 hover:text-amber-300 cursor-pointer"
              >
                Bubbles
              </button>
              , I enforce server-side authorization invariants over clean Prisma persistence. In{" "}
              <button
                type="button"
                onClick={() => {
                  onSelectProjectTab(1);
                  onNavigatePlanet(2);
                }}
                className="text-sky-200 font-medium underline decoration-sky-400/50 hover:text-amber-300 cursor-pointer"
              >
                MidOS
              </button>
              , I built two-level page tables, LRU eviction, and strict process isolation—and in{" "}
              <button
                type="button"
                onClick={() => {
                  onSelectProjectTab(2);
                  onNavigatePlanet(2);
                }}
                className="text-emerald-200 font-medium underline decoration-emerald-400/50 hover:text-amber-300 cursor-pointer"
              >
                Storefront
              </button>
              , a 3NF MySQL schema with role-based access control.
            </p>

            {/* Desktop Full Depth Narrative */}
            <div className="hidden sm:block space-y-2 text-neutral-200/95 text-sm leading-relaxed">
              <p>
                I treat application security and systems design as concrete engineering constraints
                rather than afterthoughts. In{" "}
                <button
                  type="button"
                  onClick={() => {
                    onSelectProjectTab(0);
                    onNavigatePlanet(2);
                  }}
                  className="text-teal-200 font-medium underline decoration-teal-400/50 underline-offset-2 hover:text-amber-300 cursor-pointer transition-colors"
                >
                  Bubbles
                </button>
                , every community transition and lifecycle action is guarded by server-side
                authorization invariants backed by clean Prisma ORM persistence and SQLite schemas.
              </p>
              <p>
                That same discipline carries down to the runtime and database layer: implementing
                two-level page tables, LRU eviction with dirty-bit tracking, and process isolation
                in{" "}
                <button
                  type="button"
                  onClick={() => {
                    onSelectProjectTab(1);
                    onNavigatePlanet(2);
                  }}
                  className="text-sky-200 font-medium underline decoration-sky-400/50 underline-offset-2 hover:text-amber-300 cursor-pointer transition-colors"
                >
                  MidOS
                </button>
                , alongside a normalized 3NF MySQL schema, session management, and role-based access
                control in{" "}
                <button
                  type="button"
                  onClick={() => {
                    onSelectProjectTab(2);
                    onNavigatePlanet(2);
                  }}
                  className="text-emerald-200 font-medium underline decoration-emerald-400/50 underline-offset-2 hover:text-amber-300 cursor-pointer transition-colors"
                >
                  Storefront
                </button>
                .
              </p>
            </div>

            {/* Academic Milestone + Core Principles */}
            <div className="grid grid-cols-1 gap-2.5 pt-2 border-t border-white/10">
              {/* Academic Milestone */}
              <div className="p-2.5 sm:p-3 rounded-sm bg-black/35 border border-green-400/20">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-neutral-300">
                    Academic Milestone
                  </span>
                  <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-green-950/75 border border-green-500/40 text-green-300 rounded-sm">
                    Completed
                  </span>
                </div>
                <p className="text-white font-semibold text-xs sm:text-sm">
                  B.S. in Computer Science
                </p>
                <p className="text-[11px] sm:text-xs text-neutral-300/90 mt-0.5 leading-snug">
                  Operating Systems, Networks, Security Fundamentals, Database Systems.
                </p>
              </div>

              {/* 3 Core Principles */}
              <div className="space-y-1.5">
                <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-widest text-neutral-300 block">
                  Core Principles
                </span>
                <ul className="space-y-1.5 text-[11px] sm:text-xs text-neutral-300">
                  <li className="flex items-start gap-2">
                    <span className="text-green-400 font-mono font-bold shrink-0">01</span>
                    <span>
                      <strong className="text-white font-medium">End-to-end craft:</strong> Clean
                      interfaces backed by robust servers.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-400 font-mono font-bold shrink-0">02</span>
                    <span>
                      <strong className="text-white font-medium">Defensive design:</strong> Enforce
                      authorization and validate all boundaries.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-green-400 font-mono font-bold shrink-0">03</span>
                    <span>
                      <strong className="text-white font-medium">Continuous growth:</strong>{" "}
                      Expanding in networking and cybersecurity.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* PLANET 2: PELAGIA-03 // PROJECT DOSSIERS                          */}
        {/* ================================================================= */}
        {safeIndex === 2 && (
          <div
            className="relative bg-[#030908]/86 backdrop-blur-md border border-white/10 border-l-2 rounded-lg p-3.5 sm:p-5 space-y-2.5 sm:space-y-3 shadow-[0_16px_44px_rgba(0,0,0,0.65)]"
            style={{ borderLeftColor: current.accentHex }}
          >
            {/* Top Glowing Accent Hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-px opacity-70 pointer-events-none"
              style={{
                background: `linear-gradient(90deg, ${current.accentHex}, #fbbf24 50%, transparent)`,
              }}
            />

            {/* Header Row */}
            <div className="flex flex-col items-start sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-white/10 pb-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-sky-300">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-sky-400 shadow-[0_0_8px_#38bdf8] animate-pulse shrink-0"
                  />
                  <span>03 // FEATURED PROJECTS</span>
                </div>
                <h2 className="text-base sm:text-xl font-bold tracking-tight text-white mt-0.5 leading-tight">
                  <BitText
                    text="Featured Systems & Builds"
                    active={isVisible && safeIndex === 2}
                    delay={80}
                    isHeading
                  />
                </h2>
              </div>

              <Link
                href="/projects"
                onClick={(e) => {
                  e.preventDefault();
                  navigateWithTransition("/projects");
                }}
                className="shrink-0 inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 border border-sky-400/40 bg-sky-950/50 text-sky-200 hover:text-white hover:border-amber-300/60 font-mono text-[11px] uppercase tracking-wider transition-all rounded-sm cursor-pointer whitespace-nowrap"
              >
                <span>All Projects</span>
                <FaArrowRight aria-hidden="true" size={9} />
              </Link>
            </div>

            {/* Interactive 3-Tab Selector (Accessible ARIA Tablist) */}
            <div
              role="tablist"
              aria-label="Featured projects"
              className="flex flex-wrap gap-1.5"
            >
              {PROJECT_TABS.map((tab, idx) => {
                const selected = activeProjectTab === idx;
                return (
                  <button
                    key={tab.num}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    id={`project-tab-${idx}`}
                    role="tab"
                    type="button"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    aria-controls={`project-panel-${idx}`}
                    onClick={() => onSelectProjectTab(idx)}
                    onKeyDown={(e) => {
                      const count = PROJECT_TABS.length;
                      let nextIdx: number | null = null;
                      if (e.key === "ArrowRight") {
                        nextIdx = (idx + 1) % count;
                      } else if (e.key === "ArrowLeft") {
                        nextIdx = (idx - 1 + count) % count;
                      } else if (e.key === "Home") {
                        nextIdx = 0;
                      } else if (e.key === "End") {
                        nextIdx = count - 1;
                      }
                      if (nextIdx !== null) {
                        e.preventDefault();
                        onSelectProjectTab(nextIdx);
                        tabRefs.current[nextIdx]?.focus();
                      }
                    }}
                    className={`min-h-[44px] lg:min-h-0 px-2.5 py-2 lg:py-1.5 border text-[11px] font-mono uppercase tracking-wider transition-all duration-200 flex items-center gap-1.5 cursor-pointer rounded-sm ${
                      selected
                        ? "bg-sky-950/75 border-sky-400 text-sky-200 font-bold shadow-[0_0_14px_rgba(56,189,248,0.25)]"
                        : "bg-black/35 border-white/10 text-neutral-300 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <span className={selected ? "text-amber-300" : "opacity-65"}>{tab.num}</span>
                    <span>{tab.label}</span>
                    <span
                      className={`hidden sm:inline text-[11px] px-1.5 py-0.5 border rounded-[2px] ${
                        selected
                          ? "border-sky-400/50 bg-sky-900/50 text-sky-200"
                          : "border-white/10 bg-white/[0.03] text-neutral-300"
                      }`}
                    >
                      {tab.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* TAB 0: BUBBLES SOCIAL PLATFORM */}
            {activeProjectTab === 0 && (
              <div
                id="project-panel-0"
                role="tabpanel"
                tabIndex={0}
                aria-labelledby="project-tab-0"
                className="space-y-2.5 sm:space-y-3 pt-1 cursor-default"
              >
                <div className="flex flex-wrap items-start justify-between gap-1.5">
                  <div>
                    <span className="text-[10px] font-mono text-teal-400 uppercase tracking-wider block">
                      Full-Stack Architecture · Next.js &amp; React 19
                    </span>
                    <h3 className="text-sm sm:text-lg font-bold text-white leading-tight mt-0.5">
                      Bubbles Social Platform
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 text-[9px] sm:text-[10px] font-mono bg-amber-400/10 text-amber-300 border border-amber-400/40 tracking-wider rounded-sm uppercase">
                    Working Alpha · Showcase Available
                  </span>
                </div>

                {/* Plain-Language Overview + Scannable Architecture Highlights */}
                <p className="text-neutral-200/95 text-xs sm:text-sm leading-relaxed">
                  A full-stack topic-based social platform built as an alternative to algorithmic
                  feeds, pairing a Frutiger Aero UI with structured community scaling. Engineered
                  with Next.js, React 19, TypeScript, Prisma ORM, and SQLite.
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] sm:text-xs text-neutral-300 leading-snug list-disc pl-4 marker:text-teal-400">
                  <li>
                    <strong className="text-white font-medium">Structured Communities:</strong>{" "}
                    Spaces &amp; multi-topic Clouds with 100-member scaling
                  </li>
                  <li>
                    <strong className="text-white font-medium">Intentional Discussions:</strong>{" "}
                    Central Field refresh, stance labels &amp; JSON archive exports
                  </li>
                </ul>

                {/* Action Strip with ALL 3 Exact Links + Privacy Clarification */}
                <div className="p-2.5 bg-black/45 border border-teal-500/30 rounded-sm space-y-2 font-mono">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <a
                      href="https://youtu.be/p5OGBDskJ4k"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 border border-transparent bg-gradient-to-r from-teal-400 via-emerald-300 to-amber-300 text-neutral-950 font-bold uppercase tracking-wider hover:brightness-110 transition-all rounded-sm"
                    >
                      <FaVideo aria-hidden="true" size={11} className="shrink-0" />
                      <span>Watch Video Demo</span>
                      <FaExternalLinkAlt aria-hidden="true" size={8} />
                    </a>
                    <a
                      href="https://github.com/Abrar-Quadri26710/BubblesShowcase"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 border border-teal-400/40 bg-teal-950/70 text-teal-200 hover:text-white hover:border-teal-300 uppercase tracking-wider transition-all rounded-sm"
                    >
                      <SiGithub aria-hidden="true" size={11} />
                      <span>Showcase Repo</span>
                      <FaExternalLinkAlt aria-hidden="true" size={8} />
                    </a>
                    <a
                      href="mailto:mirrowdin@gmail.com?subject=Inquiry%20regarding%20Bubbles%20Social%20Platform"
                      className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 border border-white/15 bg-white/[0.05] text-neutral-100 hover:border-amber-300/60 hover:text-amber-200 uppercase tracking-wider transition-all rounded-sm"
                    >
                      <span>Request Demo</span>
                      <FaArrowRight aria-hidden="true" size={8} />
                    </a>
                  </div>
                  <p className="text-[11px] sm:text-xs font-sans text-neutral-300 leading-snug">
                    Core codebase is private; public architecture showcase and video walkthrough are
                    available above, with private live demos on request.
                  </p>
                </div>

                {/* 4 Compact Spec Tiles (Desktop/Tablet — covered in bullets on < sm for zero-clip fit) */}
                <div className="hidden sm:grid sm:grid-cols-4 gap-1.5 pt-1.5 border-t border-white/10 text-[11px] font-mono">
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Community
                    </span>
                    <span className="text-neutral-100 font-medium">Spaces &amp; Clouds</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Discovery
                    </span>
                    <span className="text-neutral-100 font-medium">Central Field &amp; Refresh</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Full-Stack
                    </span>
                    <span className="text-neutral-100 font-medium">Next.js / Prisma / SQLite</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Security
                    </span>
                    <span className="text-neutral-100 font-medium">Server Invariant Checks</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 1: MIDOS VIRTUAL OPERATING SYSTEM */}
            {activeProjectTab === 1 && (
              <div
                id="project-panel-1"
                role="tabpanel"
                tabIndex={0}
                aria-labelledby="project-tab-1"
                className="space-y-2.5 sm:space-y-3 pt-1 cursor-default"
              >
                <div className="flex flex-wrap items-start justify-between gap-1.5">
                  <div>
                    <span className="text-[10px] font-mono text-sky-400 uppercase tracking-wider block">
                      Virtual Operating System · C# &amp; .NET
                    </span>
                    <h3 className="text-sm sm:text-lg font-bold text-white leading-tight mt-0.5">
                      MidOS Virtual Operating System
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-mono bg-sky-400/10 text-sky-200 border border-sky-400/40 tracking-wider rounded-sm uppercase">
                    Open Source · C# .NET
                  </span>
                </div>

                <p className="text-neutral-200/95 text-xs sm:text-sm leading-relaxed">
                  A virtual operating system built from scratch to explore system-level process
                  scheduling and execution isolation. Implements cooperative and preemptive task
                  switching, virtual memory management with two-level page tables and LRU page
                  eviction, mutex and event synchronization, and dynamic heap allocation.
                </p>

                {/* Action Strip */}
                <div className="p-2.5 bg-black/45 border border-sky-500/30 rounded-sm space-y-2 font-mono">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <a
                      href="https://github.com/Abrar-Quadri26710/MidOS"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 border border-transparent bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 text-neutral-950 font-bold uppercase tracking-wider hover:brightness-110 transition-all rounded-sm"
                      aria-label="MidOS Source Repo"
                    >
                      <SiGithub aria-hidden="true" size={12} />
                      <span>Source Repo</span>
                      <FaExternalLinkAlt aria-hidden="true" size={8} />
                    </a>
                  </div>
                  <p className="text-[11px] sm:text-xs font-sans text-neutral-300 leading-snug">
                    Public C#/.NET repository with scheduler, two-level virtual memory, and
                    synchronization source code.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1.5 border-t border-white/10 text-[11px] font-mono">
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Memory
                    </span>
                    <span className="text-neutral-100 font-medium">2-Level Page Tables</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Eviction
                    </span>
                    <span className="text-neutral-100 font-medium">LRU + Dirty Bit</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Isolation
                    </span>
                    <span className="text-neutral-100 font-medium">Process Boundaries</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Pipeline
                    </span>
                    <span className="text-neutral-100 font-medium">Custom FDE Engine</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: STOREFRONT E-COMMERCE PLATFORM */}
            {activeProjectTab === 2 && (
              <div
                id="project-panel-2"
                role="tabpanel"
                tabIndex={0}
                aria-labelledby="project-tab-2"
                className="space-y-2.5 sm:space-y-3 pt-1 cursor-default"
              >
                <div className="flex flex-wrap items-start justify-between gap-1.5">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block">
                      Full-Stack Web &amp; Persistence · PHP &amp; MySQL
                    </span>
                    <h3 className="text-sm sm:text-lg font-bold text-white leading-tight mt-0.5">
                      Storefront E-Commerce Platform
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-mono bg-emerald-400/10 text-emerald-200 border border-emerald-400/40 tracking-wider rounded-sm uppercase">
                    Open Source · PHP / MySQL
                  </span>
                </div>

                <p className="text-neutral-200/95 text-xs sm:text-sm leading-relaxed">
                  An e-commerce web platform engineered with PHP and MySQL, designed to reinforce
                  backend software engineering, session security, and database normalization.
                  Features user authentication, role-based access control, an administrative
                  management panel, and a normalized relational schema preventing data anomalies.
                </p>

                {/* Action Strip */}
                <div className="p-2.5 bg-black/45 border border-emerald-500/30 rounded-sm space-y-2 font-mono">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <a
                      href="https://github.com/Abrar-Quadri26710/StoreFrontWebsite"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 border border-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 text-neutral-950 font-bold uppercase tracking-wider hover:brightness-110 transition-all rounded-sm"
                      aria-label="Storefront Source Repo"
                    >
                      <SiGithub aria-hidden="true" size={12} />
                      <span>Source Repo</span>
                      <FaExternalLinkAlt aria-hidden="true" size={8} />
                    </a>
                  </div>
                  <p className="text-[11px] sm:text-xs font-sans text-neutral-300 leading-snug">
                    Public PHP &amp; MySQL repository covering authentication, RBAC admin
                    workflows, and 3NF schema design.
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1.5 border-t border-white/10 text-[11px] font-mono">
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Backend
                    </span>
                    <span className="text-neutral-100 font-medium">PHP Session Engine</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Database
                    </span>
                    <span className="text-neutral-100 font-medium">MySQL 3NF Schema</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Access Control
                    </span>
                    <span className="text-neutral-100 font-medium">Role-Based (RBAC)</span>
                  </div>
                  <div className="p-2 bg-black/40 border border-white/10 rounded-sm">
                    <span className="text-neutral-300 block text-[11px] uppercase tracking-wider">
                      Cart State
                    </span>
                    <span className="text-neutral-100 font-medium">Session Persistence</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================================================================= */}
        {/* SECTION 3: TECH STACK (3 SCANNABLE DOMAIN CLUSTERS)               */}
        {/* ================================================================= */}
        {safeIndex === 3 && (
          <div
            className="relative bg-[#030908]/78 backdrop-blur-md border border-white/10 border-l-2 rounded-lg p-3.5 sm:p-5 space-y-3.5 shadow-[0_16px_44px_rgba(0,0,0,0.65)]"
            style={{ borderLeftColor: current.accentHex }}
          >
            {/* Top Glowing Accent Hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-px opacity-70 pointer-events-none"
              style={{
                background: `linear-gradient(90deg, ${current.accentHex}, #38bdf8 55%, transparent)`,
              }}
            />

            {/* Header Rail */}
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-white/10 pb-2">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-purple-300">
                  <span
                    aria-hidden="true"
                    className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-[0_0_8px_#c084fc] animate-pulse shrink-0"
                  />
                  <span>04 // TECH STACK</span>
                </div>
                <h2 className="text-base sm:text-xl font-bold tracking-tight text-white mt-0.5 leading-tight">
                  <BitText
                    text="Tools and technologies I rely on."
                    active={isVisible && safeIndex === 3}
                    delay={80}
                    isHeading
                  />
                </h2>
              </div>
              <div className="text-[11px] font-mono text-amber-300/90 tracking-wider uppercase">
                Full-Stack &amp; Systems
              </div>
            </div>

            {/* Grouped into 3 Scannable Domain Clusters with Distinct Accent & Shipped Proof */}
            <div className="space-y-3">
              {/* Cluster 1: Full-Stack Web */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-teal-300">
                  Full-Stack Web
                </h3>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <TechBitNode
                    icon={<SiTypescript size={15} />}
                    label="TypeScript"
                    sublabel="Bubbles · Portfolio"
                    accent="teal"
                    active={isVisible && safeIndex === 3}
                    delayIndex={0}
                  />
                  <TechBitNode
                    icon={<SiReact size={15} />}
                    label="React 19"
                    sublabel="Bubbles · Server & Client UI"
                    accent="teal"
                    active={isVisible && safeIndex === 3}
                    delayIndex={1}
                  />
                  <TechBitNode
                    icon={<SiNextdotjs size={15} />}
                    label="Next.js 16"
                    sublabel="App Router · Portfolio"
                    accent="teal"
                    active={isVisible && safeIndex === 3}
                    delayIndex={2}
                  />
                  <TechBitNode
                    icon={<SiTailwindcss size={15} />}
                    label="Tailwind CSS v4"
                    sublabel="Responsive Glass & HUD UI"
                    accent="teal"
                    active={isVisible && safeIndex === 3}
                    delayIndex={3}
                  />
                </div>
              </div>

              {/* Cluster 2: Backend & Data */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-sky-300">
                  Backend &amp; Data
                </h3>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <TechBitNode
                    icon={<SiPrisma size={15} />}
                    label="Prisma ORM"
                    sublabel="Bubbles · Schema & Migrations"
                    accent="sky"
                    active={isVisible && safeIndex === 3}
                    delayIndex={4}
                  />
                  <TechBitNode
                    icon={<SiPhp size={15} />}
                    label="PHP"
                    sublabel="Storefront · Session Engine"
                    accent="sky"
                    active={isVisible && safeIndex === 3}
                    delayIndex={5}
                  />
                  <TechBitNode
                    icon={<SiMysql size={15} />}
                    label="MySQL / SQL"
                    sublabel="Storefront · 3NF Normalization"
                    accent="sky"
                    active={isVisible && safeIndex === 3}
                    delayIndex={6}
                  />
                  <TechBitNode
                    icon={<SiSqlite size={15} />}
                    label="SQLite"
                    sublabel="Bubbles · Local Persistence"
                    accent="sky"
                    active={isVisible && safeIndex === 3}
                    delayIndex={7}
                  />
                </div>
              </div>

              {/* Cluster 3: Systems, Networking & Security */}
              <div className="space-y-1.5">
                <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-purple-300">
                  Systems, Networking &amp; Security
                </h3>
                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                  <TechBitNode
                    icon={<FaNetworkWired size={15} />}
                    label="Networking"
                    sublabel="TCP/IP, HTTP, Protocols"
                    accent="purple"
                    active={isVisible && safeIndex === 3}
                    delayIndex={8}
                  />
                  <TechBitNode
                    icon={<FaShieldAlt size={15} />}
                    label="Cybersecurity"
                    sublabel="Bubbles Invariants · RBAC"
                    accent="purple"
                    active={isVisible && safeIndex === 3}
                    delayIndex={9}
                  />
                  <TechBitNode
                    icon={<SiLinux size={15} />}
                    label="Linux Systems"
                    sublabel="Toolchains, POSIX, Bash"
                    accent="purple"
                    active={isVisible && safeIndex === 3}
                    delayIndex={10}
                  />
                  <TechBitNode
                    icon={<TbBrandCSharp size={15} />}
                    label="C# (.NET)"
                    sublabel="MidOS · Virtual OS Kernel"
                    accent="purple"
                    active={isVisible && safeIndex === 3}
                    delayIndex={11}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/* SECTION 4: CONTACT                                                */}
        {/* ================================================================= */}
        {safeIndex === 4 && (
          <div
            className="relative bg-[#030908]/80 backdrop-blur-md border border-white/10 border-t-2 rounded-xl p-4 sm:p-6 space-y-3.5 sm:space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] overflow-hidden"
            style={{ borderTopColor: current.accentHex }}
          >
            {/* Ambient Dawn Glow */}
            <div
              aria-hidden="true"
              className="absolute -top-16 -right-16 w-48 h-48 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-16 -left-16 w-48 h-48 bg-teal-400/10 rounded-full blur-3xl pointer-events-none"
            />

            {/* Header Rail */}
            <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.16em] text-teal-300">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse shrink-0"
                />
                <span>05 // CONTACT</span>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-300/90">
                Open to SWE Roles
              </span>
            </div>

            {/* Heading */}
            <h2 className="relative text-lg sm:text-2xl font-extrabold tracking-tight text-white leading-snug">
              <BitText
                text="Open to Software Engineering opportunities."
                active={isVisible && safeIndex === 4}
                delay={80}
                isHeading
              />
            </h2>

            {/* Outreach & Next Steps */}
            <p className="relative text-neutral-200/95 text-[13px] sm:text-sm leading-relaxed">
              Available for full-time Software Engineering interviews across full-stack, networking,
              and cybersecurity tracks. Reach out directly to walk through architecture decisions,
              review code, or schedule a private live demo of{" "}
              <strong className="text-white font-medium">Bubbles</strong>.
            </p>

            {/* Visible Copyable Direct Email Bar */}
            <div className="relative flex flex-wrap items-center justify-between gap-2 rounded-sm border border-teal-400/30 bg-black/50 px-3 py-2 font-mono">
              <div className="min-w-0">
                <span className="block text-[11px] uppercase tracking-wider text-neutral-300">
                  Direct Email
                </span>
                <span className="text-xs sm:text-sm font-semibold text-teal-200 break-all select-all">
                  mirrowdin@gmail.com
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3 py-2 lg:py-1.5 rounded-sm border border-teal-400/40 bg-teal-950/60 text-teal-200 hover:text-white hover:border-teal-300 text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
              >
                {copyStatus === "copied" ? (
                  <>
                    <FaCheck aria-hidden="true" size={11} className="text-emerald-300" />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <FaCopy aria-hidden="true" size={11} />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
              {copyStatus === "failed" && (
                <p className="w-full text-[10px] text-amber-300 tracking-wide">
                  Select email above to copy
                </p>
              )}
              <span role="status" aria-live="polite" className="sr-only">
                {copyStatus === "copied"
                  ? "Email copied to clipboard"
                  : copyStatus === "failed"
                  ? "Copy blocked. Select mirrowdin@gmail.com to copy."
                  : ""}
              </span>
            </div>

            {/* Tactile Action Buttons */}
            <div className="relative flex flex-wrap items-center gap-2 sm:gap-2.5 pt-0.5">
              <a
                href="mailto:mirrowdin@gmail.com"
                className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] lg:min-h-0 px-4 py-2.5 lg:px-5 lg:py-2.5 border border-transparent bg-gradient-to-r from-teal-400 via-emerald-300 to-amber-300 text-neutral-950 font-bold font-mono text-[11px] sm:text-xs uppercase tracking-wider hover:brightness-110 shadow-[0_0_24px_rgba(45,212,191,0.35)] transition-all rounded-sm cursor-pointer"
              >
                <span>Email Abrar</span>
                <FaArrowRight aria-hidden="true" size={9} />
              </a>
              <a
                href="https://www.linkedin.com/in/abrar-quadri-03b946317/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[44px] lg:min-h-0 px-4 py-2.5 lg:px-4 lg:py-2.5 border border-white/15 bg-white/[0.04] backdrop-blur-md text-neutral-200 hover:text-white hover:border-teal-400/50 hover:bg-white/[0.09] font-mono text-[11px] sm:text-xs uppercase tracking-wider transition-all rounded-sm cursor-pointer"
              >
                <FaLinkedinIn aria-hidden="true" size={12} />
                <span>LinkedIn</span>
              </a>
              <a
                href="https://github.com/Abrar-Quadri26710"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-4 py-2.5 lg:px-4 lg:py-2.5 border border-white/10 bg-black/40 text-neutral-200 hover:text-white hover:border-amber-300/50 font-mono text-[11px] sm:text-xs uppercase tracking-wider transition-colors rounded-sm"
              >
                <SiGithub aria-hidden="true" size={12} />
                <span>GitHub</span>
              </a>
            </div>

            {/* Footer Strip Inside Card */}
            <div className="relative pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-neutral-400">
              <div>Abrar Quadri · Software Engineer Portfolio</div>
              <button
                type="button"
                onClick={() => onNavigatePlanet(0)}
                className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-2 py-1 text-teal-300 hover:text-amber-300 uppercase tracking-wider cursor-pointer font-bold transition-colors"
              >
                <span>Back to Overview ↑</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
