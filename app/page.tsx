"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import FireflyIntro from "@/components/FireflyIntro";
import SamCockpitHUD from "@/components/SamCockpitHUD";
import MissionDossier from "@/components/MissionDossier";
import { useSuitTransition } from "@/components/SuitTransitionProvider";
import { PLANET_MISSIONS } from "@/lib/missionData";

const SamSpaceScene = dynamic(() => import("@/components/SamSpaceScene"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full z-0 bg-[#020504]"
    />
  ),
});

const FLIGHT_DURATION_MS = 1850;
const GESTURE_COOLDOWN_MS = 950;
const WHEEL_IDLE_RESET_MS = 220;
const WHEEL_DELTA_THRESHOLD = 35;

export default function Home() {
  const [activePlanetIndex, setActivePlanetIndex] = useState(0);
  const [displayedPlanetIndex, setDisplayedPlanetIndex] = useState(0);
  const [isFlying, setIsFlying] = useState(false);
  const [dossierHiddenDuringFlight, setDossierHiddenDuringFlight] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [replayIntro, setReplayIntro] = useState(false);
  const [activeProjectTab, setActiveProjectTab] = useState(0); // 0: Bubbles, 1: MidOS, 2: Storefront

  const hudRootRef = useRef<HTMLDivElement | null>(null);
  const lastGestureAtRef = useRef(0);
  const lastInnerScrollAtRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelIdleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasInitializedFromUrlRef = useRef(false);
  const { registerHomeControls } = useSuitTransition();

  // Trigger responsive 3D planet-to-planet flight (interruptible — never drops clicks)
  const flyToPlanet = useCallback(
    (targetIndex: number, skipHistory = false) => {
      if (targetIndex < 0 || targetIndex >= PLANET_MISSIONS.length) {
        return;
      }
      if (targetIndex === activePlanetIndex) return;

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      setActivePlanetIndex(targetIndex);
      if (typeof window !== "undefined" && !skipHistory) {
        const nextUrl = targetIndex === 0 ? "/" : "/?sector=" + targetIndex;
        const currentState =
          window.history.state && typeof window.history.state === "object"
            ? window.history.state
            : {};
        window.history.pushState({ ...currentState, sector: targetIndex }, "", nextUrl);
      }

      if (flightTimerRef.current) clearTimeout(flightTimerRef.current);

      if (prefersReducedMotion) {
        setDisplayedPlanetIndex(targetIndex);
        setIsFlying(false);
        setDossierHiddenDuringFlight(false);
        requestAnimationFrame(() => {
          if (typeof document !== "undefined" && document.activeElement === document.body) {
            document.getElementById("main-content")?.focus();
          }
        });
        return;
      }

      // Hide current dossier immediately without swapping its text yet, so the next
      // section never flashes before the 3D planet camera flight finishes
      setIsFlying(true);
      setDossierHiddenDuringFlight(true);

      // Swap dossier content and reveal only after the 3D planet animation completes
      flightTimerRef.current = setTimeout(() => {
        setDisplayedPlanetIndex(targetIndex);
        setIsFlying(false);
        setDossierHiddenDuringFlight(false);
        if (typeof document !== "undefined" && document.activeElement === document.body) {
          document.getElementById("main-content")?.focus();
        }
      }, FLIGHT_DURATION_MS);
    },
    [activePlanetIndex]
  );

  // Sync browser Back/Forward history across sections
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const stateSector =
        typeof e.state?.sector === "number" ? e.state.sector : null;
      const params = new URLSearchParams(window.location.search);
      const paramSector = params.get("sector");
      const parsed =
        stateSector !== null
          ? stateSector
          : paramSector
          ? parseInt(paramSector, 10)
          : 0;
      const idx =
        !isNaN(parsed) && parsed >= 0 && parsed < PLANET_MISSIONS.length
          ? parsed
          : 0;
      flyToPlanet(idx, true);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [flyToPlanet]);

  // Cleanup flight & wheel inertia timers on unmount
  useEffect(() => {
    return () => {
      if (flightTimerRef.current) clearTimeout(flightTimerRef.current);
      if (wheelIdleTimerRef.current) clearTimeout(wheelIdleTimerRef.current);
    };
  }, []);

  // Register home page controls with the single persistent Navbar
  useEffect(() => {
    registerHomeControls({
      onReplayIntro: () => setReplayIntro(true),
      onNavigateScene: flyToPlanet,
      activeSectorIndex: activePlanetIndex,
    });
    return () => registerHomeControls(null);
  }, [activePlanetIndex, flyToPlanet, registerHomeControls]);

  // Read URL parameters synchronously on mount (?sector=1, ?replay=true) without delayed race
  useEffect(() => {
    if (typeof window === "undefined" || hasInitializedFromUrlRef.current) return;
    hasInitializedFromUrlRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const sectorParam = params.get("sector");
    const replayParam = params.get("replay");

    if (replayParam === "true") {
      setReplayIntro(true);
    }

    if (sectorParam) {
      const idx = parseInt(sectorParam, 10);
      if (!isNaN(idx) && idx >= 0 && idx < PLANET_MISSIONS.length) {
        setActivePlanetIndex(idx);
        setDisplayedPlanetIndex(idx);
      }
    }
  }, []);

  // Wheel & Keyboard navigation across 3D planets
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (
        document.documentElement.dataset.introOpen === "true" ||
        document.documentElement.dataset.navMenuOpen === "true" ||
        document.documentElement.dataset.sectionMenuOpen === "true"
      ) {
        return;
      }

      // Trackpad inertia lock: keep locked until wheel events pause for WHEEL_IDLE_RESET_MS
      if (wheelIdleTimerRef.current) clearTimeout(wheelIdleTimerRef.current);
      wheelIdleTimerRef.current = setTimeout(() => {
        wheelLockedRef.current = false;
      }, WHEEL_IDLE_RESET_MS);

      if (wheelLockedRef.current) return;

      const now = Date.now();
      if (now - lastGestureAtRef.current < GESTURE_COOLDOWN_MS) return;
      const target = e.target as HTMLElement | null;
      const scrollContainer = target?.closest(
        ".holo-scrollbar"
      ) as HTMLElement | null;

      if (scrollContainer) {
        const hasScroll =
          scrollContainer.scrollHeight - scrollContainer.clientHeight > 15;
        if (hasScroll) {
          const isAtBottom =
            scrollContainer.scrollTop + scrollContainer.clientHeight >=
            scrollContainer.scrollHeight - 5;
          const isAtTop = scrollContainer.scrollTop <= 5;

          if (e.deltaY > 0 && !isAtBottom) {
            lastInnerScrollAtRef.current = now;
            return;
          }
          if (e.deltaY < 0 && !isAtTop) {
            lastInnerScrollAtRef.current = now;
            return;
          }
          if (now - lastInnerScrollAtRef.current <= 650) {
            return;
          }
        }
      }

      if (Math.abs(e.deltaY) < WHEEL_DELTA_THRESHOLD) return;
      wheelLockedRef.current = true;
      lastGestureAtRef.current = now;
      if (e.deltaY > 0) {
        flyToPlanet(activePlanetIndex + 1);
      } else {
        flyToPlanet(activePlanetIndex - 1);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.documentElement.dataset.introOpen === "true" ||
        document.documentElement.dataset.navMenuOpen === "true" ||
        document.documentElement.dataset.sectionMenuOpen === "true"
      ) {
        return;
      }
      if (e.key === "Escape" && cinemaMode) {
        setCinemaMode(false);
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl?.closest('[role="tablist"]') ||
        activeEl?.tagName === "INPUT" ||
        activeEl?.tagName === "TEXTAREA" ||
        activeEl?.tagName === "SELECT"
      ) {
        return;
      }

      if (e.key === "Home") {
        e.preventDefault();
        flyToPlanet(0);
        return;
      }
      if (e.key === "End") {
        e.preventDefault();
        flyToPlanet(PLANET_MISSIONS.length - 1);
        return;
      }

      const isDown = e.key === "ArrowDown" || e.key === "PageDown";
      const isUp = e.key === "ArrowUp" || e.key === "PageUp";
      if (!isDown && !isUp) return;

      const scrollContainer =
        (activeEl?.closest(".holo-scrollbar") as HTMLElement | null) ??
        (activeEl?.id === "main-content"
          ? (document.querySelector(".holo-scrollbar") as HTMLElement | null)
          : null);
      if (scrollContainer) {
        const hasOverflow =
          scrollContainer.scrollHeight - scrollContainer.clientHeight > 15;
        if (hasOverflow) {
          const isAtBottom =
            scrollContainer.scrollTop + scrollContainer.clientHeight >=
            scrollContainer.scrollHeight - 2;
          const isAtTop = scrollContainer.scrollTop <= 2;

          if (isDown && !isAtBottom) {
            e.preventDefault();
            scrollContainer.scrollBy({ top: 96, behavior: "smooth" });
            return;
          }
          if (isUp && !isAtTop) {
            e.preventDefault();
            scrollContainer.scrollBy({ top: -96, behavior: "smooth" });
            return;
          }
        }
      }

      e.preventDefault();
      if (isDown) {
        flyToPlanet(activePlanetIndex + 1);
      } else {
        flyToPlanet(activePlanetIndex - 1);
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activePlanetIndex, cinemaMode, flyToPlanet]);

  // Mobile Touch & Swipe Navigation (Horizontal + Vertical)
  useEffect(() => {
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let isTouchActive = false;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      startTime = Date.now();
      isTouchActive = true;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (
        document.documentElement.dataset.introOpen === "true" ||
        document.documentElement.dataset.navMenuOpen === "true" ||
        document.documentElement.dataset.sectionMenuOpen === "true"
      ) {
        isTouchActive = false;
        return;
      }
      if (!isTouchActive) return;
      isTouchActive = false;
      const now = Date.now();
      if (now - lastGestureAtRef.current < GESTURE_COOLDOWN_MS) return;
      if (e.changedTouches.length !== 1) return;

      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = startX - endX;
      const diffY = startY - endY;
      const duration = Date.now() - startTime;

      const target = e.target as HTMLElement | null;
      if (
        target?.closest("button") ||
        target?.closest("a") ||
        target?.closest("input")
      ) {
        if (duration < 250 && Math.abs(diffX) < 15 && Math.abs(diffY) < 15) {
          return;
        }
      }

      const scrollContainer = target?.closest(
        ".holo-scrollbar"
      ) as HTMLElement | null;
      const hasOverflow = Boolean(
        scrollContainer &&
          scrollContainer.scrollHeight - scrollContainer.clientHeight > 15
      );

      // Horizontal swipe: frictionless planet jumping (disabled inside overflowed scrollable cards)
      if (
        !hasOverflow &&
        Math.abs(diffX) > 40 &&
        Math.abs(diffX) > Math.abs(diffY) * 1.1
      ) {
        lastGestureAtRef.current = now;
        if (diffX > 0) flyToPlanet(activePlanetIndex + 1);
        else flyToPlanet(activePlanetIndex - 1);
        return;
      }

      // Vertical swipe: respects inner scrollable dossiers
      const minDistance = hasOverflow ? 65 : duration < 350 ? 30 : 50;
      if (Math.abs(diffY) > minDistance && Math.abs(diffY) > Math.abs(diffX)) {
        if (hasOverflow && scrollContainer) {
          if (diffY > 0) {
            const isAtBottom =
              scrollContainer.scrollTop + scrollContainer.clientHeight >=
              scrollContainer.scrollHeight - 2;
            if (isAtBottom) {
              lastGestureAtRef.current = now;
              flyToPlanet(activePlanetIndex + 1);
            }
          } else {
            const isAtTop = scrollContainer.scrollTop <= 2;
            if (isAtTop) {
              lastGestureAtRef.current = now;
              flyToPlanet(activePlanetIndex - 1);
            }
          }
        } else {
          lastGestureAtRef.current = now;
          if (diffY > 0) flyToPlanet(activePlanetIndex + 1);
          else flyToPlanet(activePlanetIndex - 1);
        }
      }
    };

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
    };
  }, [activePlanetIndex, flyToPlanet]);

  const currentMission = PLANET_MISSIONS[activePlanetIndex] ?? PLANET_MISSIONS[0];

  return (
    <div
      ref={hudRootRef}
      className="fixed inset-0 overflow-hidden bg-[#020504] text-neutral-200 font-sans"
      style={
        {
          "--planet-x": "70%",
          "--planet-y": "50%",
          "--warp": "0",
          "--cam-roll": "0deg",
        } as React.CSSProperties
      }
    >
      {/* Screen-reader live announcement on section or view-mode change */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {cinemaMode
          ? `Free look mode active on ${currentMission.title}. Press Escape to show content.`
          : `Section ${activePlanetIndex + 1} of ${PLANET_MISSIONS.length}: ${currentMission.title}`}
      </div>

      {/* True 3D WebGL Planetary Spaceflight Engine (Three.js + Custom GLSL Shaders) */}
      <SamSpaceScene
        activePlanetIndex={activePlanetIndex}
        isFlying={isFlying}
        cinemaMode={cinemaMode}
        hudRootRef={hudRootRef}
      />

      {/* Opening Transformation Animation */}
      <FireflyIntro
        forcePlay={replayIntro}
        onComplete={() => setReplayIntro(false)}
      />

      {/* Main Content Landmarks & Asymmetric Section Dossiers */}
      <main
        id="main-content"
        tabIndex={-1}
        className="fixed inset-0 z-20 pointer-events-none focus:outline-none"
      >
        <MissionDossier
          activePlanetIndex={displayedPlanetIndex}
          isFlying={dossierHiddenDuringFlight}
          cinemaMode={cinemaMode}
          activeProjectTab={activeProjectTab}
          onSelectProjectTab={setActiveProjectTab}
          onNavigatePlanet={flyToPlanet}
        />
      </main>

      {/* Orbital Cockpit HUD & Waypoint Controls */}
      <SamCockpitHUD
        activePlanetIndex={activePlanetIndex}
        isFlying={isFlying}
        showTransitBanner={dossierHiddenDuringFlight}
        cinemaMode={cinemaMode}
        onToggleCinemaMode={() => setCinemaMode((prev) => !prev)}
        onSelectPlanet={flyToPlanet}
      />
    </div>
  );
}
