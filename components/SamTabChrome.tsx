"use client";

import React from "react";

export interface SamTabChromeProps {
  /** Subsystem label shown in the top-left visor rail */
  subsystemCode: string;
  /** Human-readable subsystem title */
  subsystemLabel: string;
  /** Right-side telemetry status badge */
  statusText?: string;
  /** Accent tint: emerald (default SAM), amber (warm standby), sky (archive) */
  tone?: "emerald" | "amber" | "sky";
  /** Whether to show the subtle deep-space nebula backdrop */
  showNebula?: boolean;
  /** Whether to show the top visor subsystem telemetry strip (disable when page has its own top toolbar) */
  showTelemetryStrip?: boolean;
}

export default function SamTabChrome({
  subsystemCode,
  subsystemLabel,
  statusText = "SYS_CHECK // NOMINAL",
  tone = "emerald",
  showNebula = true,
  showTelemetryStrip = true,
}: SamTabChromeProps) {
  const accentStroke =
    tone === "amber" ? "#fbbf24" : tone === "sky" ? "#38bdf8" : "#2dd4bf";
  const secondaryStroke = tone === "amber" ? "#f59e0b" : "#fbbf24";
  const dotClass =
    tone === "amber"
      ? "bg-amber-400 shadow-[0_0_8px_#fbbf24]"
      : tone === "sky"
      ? "bg-sky-400 shadow-[0_0_8px_#38bdf8]"
      : "bg-teal-400 shadow-[0_0_8px_#2dd4bf]";
  const textAccent =
    tone === "amber"
      ? "text-amber-300"
      : tone === "sky"
      ? "text-sky-300"
      : "text-teal-300";
  const borderAccent =
    tone === "amber"
      ? "border-amber-400/30"
      : tone === "sky"
      ? "border-sky-400/30"
      : "border-teal-400/30";

  return (
    <>
      {/* Unified Deep Space Nebula Backdrop (Keeps user inside the SAM space movie) */}
      {showNebula && (
        <div
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-cover bg-center opacity-25 scale-105 transition-opacity duration-1000"
            style={{ backgroundImage: "url('/textures/nebula-skybox.jpg')" }}
          />
          <div
            className="absolute inset-0 transition-colors duration-1000"
            style={{
              background:
                tone === "amber"
                  ? "radial-gradient(ellipse at 50% 45%, rgba(140,58,21,0.38) 0%, rgba(12,6,3,0.88) 65%, rgba(2,5,4,0.98) 100%)"
                  : "radial-gradient(ellipse at 50% 35%, rgba(6,28,24,0.35) 0%, rgba(2,6,5,0.86) 68%, rgba(2,5,4,0.97) 100%)",
            }}
          />
          {/* Subtle SAM Coordinate Mesh */}
          <div
            className="absolute inset-0 opacity-[0.045]"
            style={{
              backgroundImage: `linear-gradient(to right, ${accentStroke} 1px, transparent 1px), linear-gradient(to bottom, ${accentStroke} 1px, transparent 1px)`,
              backgroundSize: "72px 72px",
            }}
          />
        </div>
      )}

      {/* Curved SAM Optical Visor Framing (Unobtrusive Desktop Cinema Scope) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-30 overflow-hidden"
      >
        {/* Subtle Vignette */}
        <div className="absolute inset-0 shadow-[inset_0_0_110px_rgba(0,0,0,0.78)]" />

        {/* Desktop Curved Visor SVG Arcs */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="hidden md:block absolute inset-0 w-full h-full opacity-45"
        >
          {/* Left Optical Visor Curve */}
          <path
            d="M 28 110 Q 10 450 28 790"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.2"
            strokeOpacity="0.45"
          />
          <path
            d="M 28 110 L 58 92"
            fill="none"
            stroke={secondaryStroke}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <path
            d="M 28 790 L 58 808"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />

          {/* Right Optical Visor Curve */}
          <path
            d="M 1412 110 Q 1430 450 1412 790"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.2"
            strokeOpacity="0.45"
          />
          <path
            d="M 1412 110 L 1382 92"
            fill="none"
            stroke={secondaryStroke}
            strokeWidth="1.5"
            strokeOpacity="0.65"
          />
          <path
            d="M 1412 790 L 1382 808"
            fill="none"
            stroke={accentStroke}
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />

          {/* Delicate Center-Side Attitude Ticks */}
          <line x1="18" y1="450" x2="34" y2="450" stroke={secondaryStroke} strokeWidth="1.5" strokeOpacity="0.6" />
          <line x1="1406" y1="450" x2="1422" y2="450" stroke={secondaryStroke} strokeWidth="1.5" strokeOpacity="0.6" />
          <line x1="22" y1="415" x2="30" y2="415" stroke={accentStroke} strokeWidth="1" strokeOpacity="0.4" />
          <line x1="22" y1="485" x2="30" y2="485" stroke={accentStroke} strokeWidth="1" strokeOpacity="0.4" />
          <line x1="1410" y1="415" x2="1418" y2="415" stroke={accentStroke} strokeWidth="1" strokeOpacity="0.4" />
          <line x1="1410" y1="485" x2="1418" y2="485" stroke={accentStroke} strokeWidth="1" strokeOpacity="0.4" />
        </svg>

        {/* Top Visor Subsystem Telemetry Strip (Desktop) */}
        {showTelemetryStrip && (
          <div className="hidden md:flex items-center justify-between gap-3 absolute top-[74px] left-12 right-12">
            <div
              className={`flex items-center gap-2 px-3 py-1 bg-[#030807]/80 backdrop-blur-md border ${borderAccent} rounded-sm text-[11px] font-mono uppercase tracking-[0.16em] whitespace-nowrap`}
            >
              <span className={`w-1.5 h-1.5 rounded-full animate-pulse shrink-0 ${dotClass}`} />
              <span className={textAccent}>{subsystemCode}</span>
              <span className="hidden lg:inline text-neutral-500">//</span>
              <span className="hidden lg:inline text-neutral-200">{subsystemLabel}</span>
            </div>

            <div
              className={`flex items-center gap-2.5 px-3 py-1 bg-[#030807]/80 backdrop-blur-md border ${borderAccent} rounded-sm text-[11px] font-mono uppercase tracking-[0.14em] text-neutral-300 whitespace-nowrap`}
            >
              <span className="hidden lg:inline text-amber-300/90">ORBITAL VISOR // v2.4</span>
              <span className="hidden lg:inline text-neutral-600">|</span>
              <span className={textAccent}>{statusText}</span>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
