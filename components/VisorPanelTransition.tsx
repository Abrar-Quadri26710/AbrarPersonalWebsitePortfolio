"use client";

import React, { useEffect, useRef, useState } from "react";
import type { SuitTransitionState } from "@/components/SuitTransitionProvider";

export type VisorTransitionMode = "open-panel" | "switch-panel" | "close-panel";

interface VisorPanelTransitionProps {
  /** Current transition phase from SuitTransitionProvider */
  transitionState: SuitTransitionState;
  /** Route being navigated from */
  fromPath: string;
  /** Route being navigated to */
  toPath: string;
  /** Direction when switching between two sub-tabs (-1 = left, 1 = right) */
  tabDirection: number;
  /** Page children wrapped so incoming visor panels animate cleanly into focus */
  children: React.ReactNode;
}

const ROUTE_META: Record<string, { label: string; accent: string; tone: "teal" | "sky" | "amber" }> = {
  "/": { label: "ORBITAL FLIGHT VIEW", accent: "#2dd4bf", tone: "teal" },
  "/projects": { label: "PROJECTS ARCHIVE", accent: "#38bdf8", tone: "sky" },
  "/about": { label: "ORBITAL MIND MAP", accent: "#2dd4bf", tone: "teal" },
  "/relax": { label: "AMBIENT LOUNGE", accent: "#fbbf24", tone: "amber" },
};

const ROUTE_ORDER: Record<string, number> = {
  "/": 0,
  "/projects": 1,
  "/about": 2,
  "/relax": 3,
};

export function getVisorRouteDirection(fromPath: string, toPath: string): number {
  const fromIdx = ROUTE_ORDER[fromPath] ?? 0;
  const toIdx = ROUTE_ORDER[toPath] ?? 0;
  return toIdx >= fromIdx ? 1 : -1;
}

export function getVisorTransitionMode(fromPath: string, toPath: string): VisorTransitionMode {
  if (fromPath === "/" && toPath !== "/") return "open-panel";
  if (fromPath !== "/" && toPath === "/") return "close-panel";
  return "switch-panel";
}

/**
 * Self-contained optical mech-visor HUD transition overlay & panel projection wrapper.
 * To disable or revert completely, set ENABLE_VISOR_PANEL_ANIMATIONS = false in
 * components/SuitTransitionProvider.tsx (or delete this file).
 */
export default function VisorPanelTransition({
  transitionState,
  fromPath,
  toPath,
  tabDirection,
  children,
}: VisorPanelTransitionProps) {
  const [pulseActive, setPulseActive] = useState(false);
  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mode = getVisorTransitionMode(fromPath, toPath);
  const targetMeta = ROUTE_META[toPath] ?? ROUTE_META["/"];
  const isOut = transitionState === "tab-dissolve-out";
  const isIn = transitionState === "tab-dissolve-in";
  const isActive = isOut || isIn || pulseActive;

  useEffect(() => {
    if (isOut) {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      setPulseActive(true);
    } else if (isIn) {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => {
        setPulseActive(false);
      }, 620);
    } else if (transitionState === "idle" && pulseActive) {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = setTimeout(() => {
        setPulseActive(false);
      }, 450);
    }
    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
    };
  }, [isOut, isIn, transitionState, pulseActive]);

  // Opacity-only fade on children (never transform) so position: fixed descendants
  // on /projects, /about, /relax, and / never shift containing blocks on arrival
  const contentOpacity = isOut ? 0.22 : 1;
  const contentTransition = isOut
    ? "opacity 280ms ease-in"
    : isIn
    ? "opacity 420ms ease-out"
    : "none";

  const modeBadge =
    mode === "open-panel"
      ? "OPENING VISOR PANEL"
      : mode === "close-panel"
      ? "RETURNING TO FLIGHT VIEW"
      : "SWITCHING VISOR PANEL";

  const mobileModeBadge =
    mode === "open-panel"
      ? "PANEL"
      : mode === "close-panel"
      ? "FLIGHT"
      : "SWITCH";

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes visor-scan-down {
          0% { transform: translate3d(0, -10vh, 0); opacity: 0; }
          18% { opacity: 0.95; }
          85% { opacity: 0.75; }
          100% { transform: translate3d(0, 108vh, 0); opacity: 0; }
        }
        @keyframes visor-scan-up {
          0% { transform: translate3d(0, 106vh, 0); opacity: 0; }
          18% { opacity: 0.9; }
          85% { opacity: 0.7; }
          100% { transform: translate3d(0, -10vh, 0); opacity: 0; }
        }
        @keyframes visor-scan-ltr {
          0% { transform: translate3d(-12vw, 0, 0); opacity: 0; }
          20% { opacity: 0.9; }
          85% { opacity: 0.7; }
          100% { transform: translate3d(110vw, 0, 0); opacity: 0; }
        }
        @keyframes visor-scan-rtl {
          0% { transform: translate3d(110vw, 0, 0); opacity: 0; }
          20% { opacity: 0.9; }
          85% { opacity: 0.7; }
          100% { transform: translate3d(-12vw, 0, 0); opacity: 0; }
        }
        .animate-visor-scan-down { animation: visor-scan-down 820ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-visor-scan-up { animation: visor-scan-up 780ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-visor-scan-ltr { animation: visor-scan-ltr 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-visor-scan-rtl { animation: visor-scan-rtl 760ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }

        @media (prefers-reduced-motion: reduce) {
          .animate-visor-scan-down,
          .animate-visor-scan-up,
          .animate-visor-scan-ltr,
          .animate-visor-scan-rtl {
            animation: none !important;
          }
        }
      `,
        }}
      />

      {/* Page Content with Opacity-Only Cross-Fade (Preserves Viewport Containing Block for Fixed Elements) */}
      <div
        className="min-h-screen w-full"
        style={
          transitionState !== "idle"
            ? {
                opacity: contentOpacity,
                transition: contentTransition,
              }
            : undefined
        }
      >
        {children}
      </div>

      {/* Optical Mech-Visor HUD Transition Overlay (Strictly BELOW z-50 Navbar, never blocks clicks) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-[44] pointer-events-none overflow-hidden select-none"
        style={{
          opacity: isActive ? 1 : 0,
          transition: isOut ? "opacity 240ms ease-in" : "opacity 460ms ease-out",
        }}
      >
        {/* Translucent Visor Glass Dimmer */}
        <div
          className="absolute inset-0 bg-[#02090b]/80 transition-opacity duration-400"
          style={{
            opacity: isOut ? 1 : 0,
            backgroundImage: `radial-gradient(ellipse at 50% 48%, ${targetMeta.accent}24 0%, rgba(2,9,11,0.92) 72%)`,
          }}
        />

        {/* Curved Visor HUD Corner Brackets that Snap Into Lock on Panel Switch */}
        <div
          className={`absolute inset-4 sm:inset-8 transition-all duration-500 ease-out ${
            isOut
              ? "opacity-95 scale-[0.98]"
              : pulseActive
              ? "opacity-75 scale-100"
              : "opacity-0 scale-[1.02]"
          }`}
        >
          <span
            className="absolute top-14 left-0 w-7 h-7 border-t-2 border-l-2"
            style={{ borderColor: targetMeta.accent }}
          />
          <span
            className="absolute top-14 right-0 w-7 h-7 border-t-2 border-r-2 border-amber-300/80"
          />
          <span
            className="absolute bottom-2 left-0 w-7 h-7 border-b-2 border-l-2 border-amber-300/80"
          />
          <span
            className="absolute bottom-2 right-0 w-7 h-7 border-b-2 border-r-2"
            style={{ borderColor: targetMeta.accent }}
          />
        </div>

        {/* Directional Optical Scan Sweep Line */}
        {pulseActive && (
          <>
            {mode === "open-panel" && (
              <div
                key={`scan-down-${toPath}`}
                className="absolute left-0 right-0 top-0 h-[2px] animate-visor-scan-down"
                style={{
                  background: `linear-gradient(90deg, transparent, ${targetMeta.accent}, #fbbf24, ${targetMeta.accent}, transparent)`,
                  boxShadow: `0 0 22px 3px ${targetMeta.accent}99`,
                }}
              />
            )}
            {mode === "close-panel" && (
              <div
                key={`scan-up-${toPath}`}
                className="absolute left-0 right-0 top-0 h-[2px] animate-visor-scan-up"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, #2dd4bf, #fbbf24, #2dd4bf, transparent)",
                  boxShadow: "0 0 22px 3px rgba(45,212,191,0.65)",
                }}
              />
            )}
            {mode === "switch-panel" && (
              <div
                key={`scan-side-${toPath}-${tabDirection}`}
                className={`absolute top-0 bottom-0 left-0 w-[2px] ${
                  tabDirection >= 0 ? "animate-visor-scan-ltr" : "animate-visor-scan-rtl"
                }`}
                style={{
                  background: `linear-gradient(180deg, transparent, ${targetMeta.accent}, #fbbf24, ${targetMeta.accent}, transparent)`,
                  boxShadow: `0 0 22px 3px ${targetMeta.accent}99`,
                }}
              />
            )}
          </>
        )}

        {/* Brief Visor HUD Panel Mount Readout Pill (Top-Center, Below Navbar, Mobile-Safe) */}
        <div
          className={`absolute top-[68px] sm:top-[74px] left-1/2 -translate-x-1/2 max-w-[calc(100vw-2rem)] transition-all duration-300 ${
            isOut || isIn ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1.5"
          }`}
        >
          <div
            className="inline-flex max-w-full items-center gap-2 sm:gap-2.5 rounded-full border bg-[#030a0c]/92 px-3 sm:px-4 py-1.5 backdrop-blur-md font-mono text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.16em] whitespace-nowrap shadow-[0_8px_28px_rgba(0,0,0,0.75)]"
            style={{ borderColor: `${targetMeta.accent}66` }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full shrink-0"
              style={{
                backgroundColor: targetMeta.accent,
                boxShadow: `0 0 8px ${targetMeta.accent}`,
              }}
            />
            <span className="sm:hidden text-neutral-300">{mobileModeBadge}</span>
            <span className="hidden sm:inline text-neutral-300">{modeBadge}</span>
            <span className="text-amber-300/80">//</span>
            <span className="font-semibold truncate" style={{ color: targetMeta.accent }}>
              {targetMeta.label}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
