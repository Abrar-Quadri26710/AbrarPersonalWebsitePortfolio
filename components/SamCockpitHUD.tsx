"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  FaChevronUp,
  FaChevronDown,
  FaEye,
  FaEyeSlash,
  FaCrosshairs,
} from "react-icons/fa";
import { PLANET_MISSIONS } from "@/lib/missionData";

export interface SamCockpitHUDProps {
  activePlanetIndex: number;
  isFlying: boolean;
  showTransitBanner?: boolean;
  cinemaMode: boolean;
  onToggleCinemaMode: () => void;
  onSelectPlanet: (index: number) => void;
}

export function SamCockpitHUD({
  activePlanetIndex,
  isFlying,
  showTransitBanner,
  cinemaMode,
  onToggleCinemaMode,
  onSelectPlanet,
}: SamCockpitHUDProps) {
  const safeIndex = Math.min(
    Math.max(0, activePlanetIndex),
    PLANET_MISSIONS.length - 1
  );
  const current = PLANET_MISSIONS[safeIndex] ?? PLANET_MISSIONS[0];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === PLANET_MISSIONS.length - 1;
  const transitVisible = showTransitBanner ?? isFlying;
  const [sectionMenuOpen, setSectionMenuOpen] = useState(false);
  const sectionTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    document.documentElement.dataset.sectionMenuOpen = sectionMenuOpen ? "true" : "false";
    if (sectionMenuOpen) {
      window.dispatchEvent(
        new CustomEvent("sam:close-overlays", { detail: { source: "section" } })
      );
    }

    if (!sectionMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSectionMenuOpen(false);
        sectionTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sectionMenuOpen]);

  useEffect(() => {
    const handleCloseOverlays = (e: Event) => {
      const detail = (e as CustomEvent<{ source?: string }>).detail;
      if (detail?.source !== "section") {
        setSectionMenuOpen(false);
      }
    };
    window.addEventListener("sam:close-overlays", handleCloseOverlays);
    return () => {
      window.removeEventListener("sam:close-overlays", handleCloseOverlays);
      delete document.documentElement.dataset.sectionMenuOpen;
    };
  }, []);

  return (
    <>
      {/* =====================================================================
          1. UNOBTRUSIVE MOVIE-GRADE VISOR FRAMING & ATTITUDE TICKS (DESKTOP)
          ===================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 overflow-hidden select-none"
      >
        {/* Curved SAM Optical Helmet Visor Arcs */}
        <svg
          className="hidden md:block absolute inset-0 h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient
              id="sam-visor-teal-gold"
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.05" />
              <stop offset="28%" stopColor="#2dd4bf" stopOpacity="0.32" />
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.45" />
              <stop offset="72%" stopColor="#2dd4bf" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient
              id="sam-brow-grad"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0" />
              <stop offset="22%" stopColor="#2dd4bf" stopOpacity="0.28" />
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.35" />
              <stop offset="78%" stopColor="#2dd4bf" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Left curved optical visor rim */}
          <path
            d="M 52 96 Q 14 450 52 804"
            stroke="url(#sam-visor-teal-gold)"
            strokeWidth="1.2"
          />
          <path
            d="M 62 160 Q 34 450 62 740"
            stroke="#2dd4bf"
            strokeOpacity="0.14"
            strokeWidth="0.75"
            strokeDasharray="4 8"
          />
          {/* Left micro chamfered gold/teal visor accents */}
          <path
            d="M 46 132 L 58 144 M 46 768 L 58 756"
            stroke="#fbbf24"
            strokeOpacity="0.5"
            strokeWidth="1.25"
          />
          <circle cx="33" cy="450" r="2" fill="#2dd4bf" fillOpacity="0.65" />

          {/* Right curved optical visor rim */}
          <path
            d="M 1388 96 Q 1426 450 1388 804"
            stroke="url(#sam-visor-teal-gold)"
            strokeWidth="1.2"
          />
          <path
            d="M 1378 160 Q 1406 450 1378 740"
            stroke="#2dd4bf"
            strokeOpacity="0.14"
            strokeWidth="0.75"
            strokeDasharray="4 8"
          />
          {/* Right micro chamfered gold/teal visor accents */}
          <path
            d="M 1394 132 L 1382 144 M 1394 768 L 1382 756"
            stroke="#fbbf24"
            strokeOpacity="0.5"
            strokeWidth="1.25"
          />
          <circle cx="1407" cy="450" r="2" fill="#2dd4bf" fillOpacity="0.65" />

          {/* Subtle top optical brow line */}
          <path
            d="M 280 62 Q 720 44 1160 62"
            stroke="url(#sam-brow-grad)"
            strokeWidth="1"
          />
          <path
            d="M 676 52 L 700 52 M 740 52 L 764 52"
            stroke="#fbbf24"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />
        </svg>

        {/* Dynamic Attitude Horizon Ticks (tilt with --cam-roll, Cinema / Flying only) */}
        {(cinemaMode || isFlying) && (
          <div
            className="hidden md:block absolute inset-0 transition-transform duration-150 ease-out will-change-transform"
            style={{ transform: "rotate(var(--cam-roll, 0deg))" }}
          >
            {/* Left periphery pitch ladder */}
            <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col items-start gap-3 opacity-45">
              <div className="h-px w-3 bg-teal-400/50" />
              <div className="h-px w-5 bg-teal-400/65" />
              <div className="flex items-center gap-1.5">
                <div className="h-[1.5px] w-7 bg-amber-400/80 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                <span className="font-mono text-[8px] tracking-widest text-teal-300/75">
                  00
                </span>
              </div>
              <div className="h-px w-5 bg-teal-400/65" />
              <div className="h-px w-3 bg-teal-400/50" />
            </div>

            {/* Right periphery pitch ladder (inset from waypoint rail) */}
            <div className="absolute right-6 lg:right-40 top-1/2 -translate-y-1/2 flex flex-col items-end gap-3 opacity-45">
              <div className="h-px w-3 bg-teal-400/50" />
              <div className="h-px w-5 bg-teal-400/65" />
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[8px] tracking-widest text-teal-300/75">
                  00
                </span>
                <div className="h-[1.5px] w-7 bg-amber-400/80 shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
              </div>
              <div className="h-px w-5 bg-teal-400/65" />
              <div className="h-px w-3 bg-teal-400/50" />
            </div>
          </div>
        )}

        {/* =====================================================================
            2. COMBUSTION WARP OVERLAY
            ===================================================================== */}
        {/* Peripheral radial combustion glow driven by --warp */}
        <div
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: "var(--warp, 0)",
            background:
              "radial-gradient(ellipse at center, transparent 48%, rgba(45, 212, 191, 0.22) 76%, rgba(251, 191, 36, 0.34) 100%)",
          }}
        />
        {/* Secondary subtle combustion ignition vignette while flying */}
        <div
          className={`absolute inset-0 transition-opacity duration-500 ${
            isFlying ? "opacity-100" : "opacity-0"
          }`}
          style={{
            background:
              "radial-gradient(ellipse at center, transparent 58%, rgba(45, 212, 191, 0.14) 84%, rgba(251, 191, 36, 0.22) 100%)",
          }}
        />

        {/* Top-center Combustion Warp Telemetry Banner (clears immediately before dossier fades in) */}
        {transitVisible && (
          <div className="fixed left-1/2 top-20 sm:top-24 -translate-x-1/2 z-30 transition-all duration-150 opacity-100 translate-y-0 scale-100">
            <div className="flex flex-col items-center gap-1.5 rounded-full border border-amber-400/35 bg-[#030a08]/85 px-5 py-2 backdrop-blur-md shadow-[0_0_24px_rgba(45,212,191,0.22)]">
              <div className="flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.22em] text-amber-200 whitespace-nowrap">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24] animate-pulse" />
                <span>
                  TRANSIT &rarr;{" "}
                  <span className="text-teal-300">{current.title.toUpperCase()}</span>
                </span>
              </div>
              {/* Animated golden-emerald thruster bar */}
              <div className="relative h-1 w-48 sm:w-64 overflow-hidden rounded-full bg-teal-950/80">
                <div
                  className="h-full w-full rounded-full bg-gradient-to-r from-teal-400 via-amber-300 to-teal-300 animate-pulse"
                  style={{
                    boxShadow: "0 0 12px rgba(251, 191, 36, 0.75)",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* =====================================================================
            3. LIVE 3D PLANET TARGET-LOCK RETICLE (DESKTOP, FREE LOOK ONLY)
            ===================================================================== */}
        {cinemaMode && (
          <div
            className={`hidden lg:block fixed z-20 transition-opacity duration-500 will-change-transform ${
              isFlying ? "opacity-20" : "opacity-45"
            }`}
            style={{
              left: "var(--planet-x, 70%)",
              top: "var(--planet-y, 50%)",
              transform: "translate(-50%, -50%)",
            }}
          >
            <div
              className={`relative w-40 h-40 transition-transform duration-500 ease-out ${
                isFlying ? "scale-125" : "scale-100"
              }`}
            >
              {/* Outer slowly rotating optical ring */}
              <svg
                className="absolute inset-0 h-full w-full animate-[spin_28s_linear_infinite]"
                viewBox="0 0 160 160"
                fill="none"
              >
                <circle
                  cx="80"
                  cy="80"
                  r="68"
                  stroke={current.accentHex}
                  strokeOpacity="0.32"
                  strokeWidth="0.9"
                  strokeDasharray="18 10 4 10"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="54"
                  stroke="#fbbf24"
                  strokeOpacity="0.28"
                  strokeWidth="0.75"
                  strokeDasharray="6 22"
                />
              </svg>

              {/* 4 Delicate Corner Target-Lock Brackets */}
              <span
                className="absolute top-2 left-2 h-3.5 w-3.5 border-t border-l transition-colors duration-300"
                style={{ borderColor: current.accentHex }}
              />
              <span
                className="absolute top-2 right-2 h-3.5 w-3.5 border-t border-r transition-colors duration-300"
                style={{ borderColor: current.accentHex }}
              />
              <span
                className="absolute bottom-2 left-2 h-3.5 w-3.5 border-b border-l transition-colors duration-300"
                style={{ borderColor: current.accentHex }}
              />
              <span
                className="absolute bottom-2 right-2 h-3.5 w-3.5 border-b border-r transition-colors duration-300"
                style={{ borderColor: current.accentHex }}
              />

              {/* Subtle center crosshair micro-pip */}
              <div className="absolute inset-0 flex items-center justify-center opacity-40">
                <FaCrosshairs
                  className="h-3 w-3"
                  style={{ color: current.accentHex }}
                />
              </div>

              {/* Crisp Micro-Callout — flips left when dossier is right-aligned, hidden on center dossier */}
              {current.hudAlignment !== "center" && (
                <div
                  className={`absolute top-[82%] flex items-start gap-2 whitespace-nowrap ${
                    current.hudAlignment === "right"
                      ? "right-[84%] flex-row-reverse"
                      : "left-[84%]"
                  }`}
                >
                  <div
                    className="mt-1.5 h-px w-5 opacity-70"
                    style={{ backgroundColor: current.accentHex }}
                  />
                  <div className="rounded border border-teal-400/25 bg-[#030908]/80 px-2.5 py-1 backdrop-blur-sm">
                    <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-[0.16em] text-white/95">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{
                          backgroundColor: current.accentHex,
                          boxShadow: `0 0 8px ${current.accentHex}`,
                        }}
                      />
                      <span>{current.title.toUpperCase()}</span>
                    </div>
                    <div className="mt-0.5 font-mono text-[9px] tracking-[0.16em] text-amber-300/85">
                      {current.classification}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* =====================================================================
          4. TOP FLIGHT TELEMETRY BAR (FREE LOOK / TRANSIT ONLY)
          ===================================================================== */}
      {cinemaMode && (
        <div className="pointer-events-none fixed top-[66px] left-0 right-0 z-30 flex md:hidden justify-center px-4 select-none">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-[#030a08]/88 px-3.5 py-1 font-mono text-[11px] font-medium tracking-[0.1em] text-amber-200 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>FREE LOOK · TAP SHOW UI</span>
          </div>
        </div>
      )}
      {(cinemaMode || isFlying) && (
        <div className="pointer-events-none fixed top-[72px] sm:top-20 left-0 right-0 z-30 hidden md:flex items-center justify-between px-6 lg:px-10 select-none">
          {/* Top Left: Active Section Badge */}
          <div className="flex items-center gap-2.5 rounded-full border border-teal-400/20 bg-[#030a08]/80 px-3.5 py-1.5 backdrop-blur-md">
            <span
              className="h-2 w-2 rounded-full animate-beacon-pulse"
              style={{
                backgroundColor: current.accentHex,
                boxShadow: `0 0 10px ${current.accentHex}`,
              }}
            />
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] text-teal-100/95">
              {current.missionCode}{" "}
              <span className="text-amber-300/80">&mdash;</span>{" "}
              <span style={{ color: current.accentHex }}>
                {current.classification}
              </span>
            </span>
          </div>

          {/* Top Right: Flight Telemetry */}
          <div className="hidden lg:flex items-center gap-3 rounded-full border border-teal-400/15 bg-[#030a08]/80 px-4 py-1.5 font-mono text-[11px] tracking-[0.12em] text-teal-100/90 backdrop-blur-md">
            <span className="text-teal-300/95">{current.altitude}</span>
            <span className="text-teal-500/40">|</span>
            <span
              className={
                isFlying ? "text-amber-300 font-semibold" : "text-teal-200/90"
              }
            >
              {isFlying ? "IN TRANSIT" : "FREE LOOK · ESC TO EXIT"}
            </span>
          </div>
        </div>
      )}

      {/* =====================================================================
          5. SECTION WAYPOINT RAIL (DESKTOP & MOBILE)
          ===================================================================== */}
      {/* Desktop Waypoint Rail */}
      <nav
        aria-label="Desktop section navigation"
        className="pointer-events-none hidden lg:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-end gap-2.5 select-none"
      >
        {PLANET_MISSIONS.map((planet, idx) => {
          const isActive = idx === safeIndex;
          const numLabel = `0${idx + 1}`;

          return (
            <button
              key={planet.id}
              type="button"
              onClick={() => onSelectPlanet(idx)}
              aria-current={isActive ? "step" : undefined}
              className={`pointer-events-auto group flex items-center gap-2.5 rounded-full border px-3 py-1.5 font-mono text-[11px] tracking-[0.12em] transition-all duration-200 cursor-pointer backdrop-blur-md ${
                isActive
                  ? "bg-[#04100d]/92 text-white"
                  : "border-transparent bg-[#030a08]/75 text-teal-100/85 hover:border-teal-400/35 hover:bg-[#030a08]/90 hover:text-white"
              }`}
              style={
                isActive
                  ? {
                      borderColor: `${planet.accentHex}80`,
                      boxShadow: `0 0 16px ${planet.accentHex}33`,
                    }
                  : undefined
              }
            >
              <span
                className="transition-colors uppercase"
                style={isActive ? { color: planet.accentHex } : undefined}
              >
                {numLabel} {planet.shortLabel}
              </span>
              {/* Amber / Teal Diamond Indicator */}
              <span
                aria-hidden="true"
                className={`h-2 w-2 rotate-45 border transition-all duration-200 ${
                  isActive
                    ? "scale-110"
                    : "border-teal-400/50 bg-transparent group-hover:border-amber-300/75"
                }`}
                style={
                  isActive
                    ? {
                        borderColor: "#fbbf24",
                        backgroundColor: planet.accentHex,
                        boxShadow: `0 0 10px ${planet.accentHex}`,
                      }
                    : undefined
                }
              />
            </button>
          );
        })}
      </nav>

      {/* =====================================================================
          6. MINIMAL LIGHT-BLUE FLIGHT LOCK-ON RETICLE
          ===================================================================== */}
      {isFlying && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center"
        >
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center animate-sam-reticle-lock">
            {/* 4 Clean Minimal Corner Lock Brackets */}
            <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-sky-200 shadow-[0_0_10px_#7dd3fc]" />
            <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-sky-200 shadow-[0_0_10px_#7dd3fc]" />
            <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-sky-200 shadow-[0_0_10px_#7dd3fc]" />
            <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-sky-200 shadow-[0_0_10px_#7dd3fc]" />

            {/* Single Delicate Spinning Hologram Ring */}
            <div className="absolute inset-4 rounded-full border border-dashed border-sky-300/65 animate-[spin_6s_linear_infinite]" />

            {/* Subtle Center Lock Dot */}
            <div className="w-2 h-2 rounded-full bg-sky-200 shadow-[0_0_10px_#bae6fd]" />
          </div>
        </div>
      )}

      {/* =====================================================================
          7. SMOOTH CURVED BLUE-GREEN HOLOGRAPHIC LOWER MECH INSTRUMENT POD
          ===================================================================== */}
      {sectionMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => {
            setSectionMenuOpen(false);
            sectionTriggerRef.current?.focus();
          }}
          className="fixed inset-0 z-[29] lg:hidden bg-black/45 backdrop-blur-[2px]"
        />
      )}

      <footer className="pointer-events-none fixed bottom-0 left-0 right-0 z-30">
        {/* Smooth Curved Blue-Green Lower Visor Arcs with Clean Solid Thin Orange Filaments (Desktop) */}
        <svg
          viewBox="0 0 1440 68"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="hidden md:block absolute bottom-0 left-0 w-full h-[68px] pointer-events-none"
        >
          <path
            d="M 0 46 C 120 46, 175 16, 285 16"
            fill="none"
            stroke="rgba(94,234,212,0.45)"
            strokeWidth="1.4"
          />
          <path
            d="M 1440 46 C 1320 46, 1265 16, 1155 16"
            fill="none"
            stroke="rgba(94,234,212,0.45)"
            strokeWidth="1.4"
          />
          {/* Clean Solid Hair-Thin Warm Orange Secondary Filaments (No Zipper Dashes) */}
          <path
            d="M 16 39 C 118 39, 172 11, 270 11"
            fill="none"
            stroke="rgba(251,146,60,0.52)"
            strokeWidth="0.85"
          />
          <circle cx="270" cy="11" r="2" fill="rgba(251,146,60,0.85)" />
          <path
            d="M 1424 39 C 1322 39, 1268 11, 1170 11"
            fill="none"
            stroke="rgba(251,146,60,0.52)"
            strokeWidth="0.85"
          />
          <circle cx="1170" cy="11" r="2" fill="rgba(251,146,60,0.85)" />
        </svg>

        <div className="pointer-events-auto relative mx-auto w-full md:w-[min(86vw,880px)] bg-[#030a08]/78 bg-gradient-to-t from-teal-400/20 via-cyan-400/12 to-emerald-400/8 backdrop-blur-md rounded-t-2xl md:rounded-t-[34px] border-t border-x border-teal-200/45 px-3 sm:px-8 pt-2.5 pb-[max(0.55rem,env(safe-area-inset-bottom))] shadow-[inset_0_0_26px_rgba(94,234,212,0.22),0_-6px_26px_rgba(45,212,191,0.16)]">
          {/* Soft Glowing Upper Curve Highlight with Thin Orange Minor Line */}
          <div className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-px bg-gradient-to-r from-transparent via-teal-200/85 to-transparent" />
          <div className="pointer-events-none absolute top-[3px] left-1/2 -translate-x-1/2 w-1/4 h-px bg-gradient-to-r from-transparent via-orange-400/75 to-transparent" />

          <div className="flex items-center justify-between gap-2 sm:gap-3">
            {/* Left Instrument Module: Active Target & Live Thruster Spool Gauge (Desktop lg+ only so tablet uses single picker) */}
            <div className="hidden lg:flex min-w-0 items-center gap-3 sm:gap-4">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: current.accentHex,
                    boxShadow: `0 0 8px ${current.accentHex}`,
                  }}
                />
                <p className="truncate font-mono text-xs tracking-[0.12em] text-white">
                  <span className="font-bold text-teal-100">{current.title}</span>
                  <span className="mx-2 text-orange-300/90">//</span>
                  <span className="text-teal-50/95">{current.classification}</span>
                </p>
              </div>

              {/* Live Combustion Thrust Gauge (Desktop, shown during flight) or Quiet Navigation Hint */}
              {isFlying ? (
                <div className="hidden lg:flex items-center gap-2 pl-3 border-l border-orange-400/35 font-mono text-[11px] uppercase tracking-[0.14em]">
                  <span className="text-orange-300 font-bold">THRUST</span>
                  <div className="w-24 h-1.5 rounded-full bg-teal-950/45 border border-teal-200/45 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-300 via-cyan-100 to-orange-400 transition-transform duration-75 origin-left"
                      style={{
                        transform: "scaleX(calc(0.14 + var(--warp, 0) * 0.86))",
                      }}
                    />
                  </div>
                </div>
              ) : (
                <span className="hidden xl:inline-flex items-center pl-3 border-l border-teal-400/25 font-mono text-[11px] tracking-[0.08em] text-teal-200/75 whitespace-nowrap">
                  Scroll or ↑↓
                </span>
              )}
            </div>

            {/* Mobile/Tablet Tappable Labeled Section Picker (< lg) — Trigger precedes popover in DOM for forward Tab order */}
            <div className="relative inline-flex lg:hidden min-w-0 flex-1 sm:flex-initial">
              <button
                ref={sectionTriggerRef}
                type="button"
                onClick={() => setSectionMenuOpen((prev) => !prev)}
                aria-expanded={sectionMenuOpen}
                aria-controls="mobile-section-picker"
                aria-label={`Jump to section, currently 0${safeIndex + 1} of 0${PLANET_MISSIONS.length} ${current.title}`}
                className={`inline-flex min-h-[44px] min-w-0 max-w-full items-center gap-2 rounded-full border px-2.5 sm:px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-[0.04em] sm:tracking-[0.1em] text-white tabular-nums transition-all cursor-pointer active:scale-[0.98] ${
                  sectionMenuOpen
                    ? "border-amber-400/70 bg-teal-950/80 shadow-[0_0_14px_rgba(251,191,36,0.22)]"
                    : "border-orange-400/45 bg-teal-950/60 hover:border-teal-300/60"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: current.accentHex,
                    boxShadow: `0 0 8px ${current.accentHex}`,
                  }}
                />
                <span className="truncate">
                  0{safeIndex + 1}
                  <span className="hidden sm:inline"> / 0{PLANET_MISSIONS.length}</span>{" "}
                  <span className="text-teal-200/90">&middot;</span>{" "}
                  <span className="text-teal-50">{current.shortLabel}</span>
                </span>
                <FaChevronUp
                  aria-hidden="true"
                  className={`h-2.5 w-2.5 shrink-0 text-teal-300 transition-transform duration-200 ${
                    sectionMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {sectionMenuOpen && (
                <nav
                  id="mobile-section-picker"
                  aria-label="Section navigation"
                  className="lg:hidden absolute bottom-full left-0 mb-3 w-[min(calc(100vw-2rem),18rem)] rounded-2xl border border-teal-400/35 bg-[#030a08]/95 p-1.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.78),0_0_24px_rgba(45,212,191,0.18)]"
                >
                  <div className="flex flex-col gap-1">
                    {PLANET_MISSIONS.map((planet, idx) => {
                      const isActive = idx === safeIndex;
                      const numLabel = `0${idx + 1}`;
                      return (
                        <button
                          key={planet.id}
                          type="button"
                          onClick={() => {
                            setSectionMenuOpen(false);
                            if (idx === safeIndex) {
                              sectionTriggerRef.current?.focus();
                            } else {
                              onSelectPlanet(idx);
                            }
                          }}
                          aria-current={isActive ? "step" : undefined}
                          className={`flex w-full min-h-[44px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left font-mono text-xs tracking-[0.08em] transition-all cursor-pointer ${
                            isActive
                              ? "bg-teal-400/12 text-white"
                              : "border-transparent text-teal-100/85 hover:bg-teal-400/8 hover:text-white active:scale-[0.99]"
                          }`}
                          style={
                            isActive
                              ? {
                                  borderColor: `${planet.accentHex}70`,
                                  boxShadow: `0 0 14px ${planet.accentHex}26`,
                                }
                              : undefined
                          }
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="shrink-0 font-semibold tabular-nums"
                              style={{
                                color: isActive ? planet.accentHex : "rgba(94,234,212,0.7)",
                              }}
                            >
                              {numLabel}
                            </span>
                            <span className="truncate font-sans text-sm font-medium tracking-normal">
                              {planet.title}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 shrink-0 rotate-45 border transition-all ${
                              isActive
                                ? "scale-110"
                                : "border-teal-400/40 bg-transparent"
                            }`}
                            style={
                              isActive
                                ? {
                                    borderColor: "#fbbf24",
                                    backgroundColor: planet.accentHex,
                                    boxShadow: `0 0 8px ${planet.accentHex}`,
                                  }
                                : undefined
                            }
                          />
                        </button>
                      );
                    })}
                  </div>
                </nav>
              )}
            </div>

            {/* Right Instrument Module: Unified Hide/Show UI Toggle, Desktop Sector Readout & Section Chevrons */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* Unified Hide/Show UI toggle (icon-only 44x44 on < sm to prevent picker truncation, labeled on sm+) */}
              <button
                type="button"
                onClick={onToggleCinemaMode}
                aria-label={cinemaMode ? "Show UI" : "Hide UI to view 3D scene"}
                title={cinemaMode ? "Show UI (Esc)" : "Hide UI to view 3D scene"}
                aria-pressed={cinemaMode}
                className={`inline-flex h-11 min-w-[44px] sm:h-11 lg:h-9 lg:min-w-0 items-center justify-center gap-1.5 rounded-full border px-2.5 sm:px-3.5 font-mono text-[11px] font-semibold tracking-[0.1em] uppercase transition-all cursor-pointer ${
                  cinemaMode
                    ? "border-amber-400/75 bg-amber-400/20 text-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.28)] hover:bg-amber-400/30"
                    : "border-teal-200/45 bg-teal-300/18 text-white hover:border-amber-300/75 hover:text-amber-200 active:scale-95"
                }`}
              >
                {cinemaMode ? (
                  <>
                    <FaEye aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                    <span>Show UI</span>
                  </>
                ) : (
                  <>
                    <FaEyeSlash aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-teal-200" />
                    <span className="hidden sm:inline">Hide UI</span>
                  </>
                )}
              </button>

              {/* Soft Pill Sector Counter (Desktop lg+ only) */}
              <span className="hidden lg:inline-flex px-2.5 py-0.5 rounded-full bg-teal-950/50 border border-orange-400/40 font-mono text-[11px] font-semibold tracking-[0.14em] text-white tabular-nums">
                0{safeIndex + 1} / 0{PLANET_MISSIONS.length}
              </span>

              {/* Soft Rounded Blue-Green Holographic Section Chevrons (44x44 through tablet) */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onSelectPlanet(Math.max(0, safeIndex - 1))}
                  disabled={isFirst}
                  aria-label="Previous section"
                  className="inline-flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-teal-200/45 bg-teal-300/18 text-white transition-all cursor-pointer hover:border-orange-300/80 hover:bg-teal-300/32 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaChevronUp aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onSelectPlanet(
                      Math.min(PLANET_MISSIONS.length - 1, safeIndex + 1)
                    )
                  }
                  disabled={isLast}
                  aria-label="Next section"
                  className="inline-flex h-11 w-11 lg:h-9 lg:w-9 items-center justify-center rounded-full border border-teal-200/45 bg-teal-300/18 text-white transition-all cursor-pointer hover:border-orange-300/80 hover:bg-teal-300/32 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <FaChevronDown aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export default SamCockpitHUD;
