"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import VisorPanelTransition, {
  getVisorRouteDirection,
} from "@/components/VisorPanelTransition";

// Easy revert switch: set to false to restore the plain cross-dissolve transition
const ENABLE_VISOR_PANEL_ANIMATIONS = true;

export type SuitTransitionState =
  | "idle"
  | "tab-dissolve-out"
  | "tab-dissolve-in";

export interface HomeNavControls {
  onReplayIntro?: () => void;
  onNavigateScene?: (index: number) => void;
  activeSectorIndex?: number;
}

interface SuitTransitionContextValue {
  navigateWithTransition: (targetPath: string) => void;
  signalSceneReady: () => void;
  registerHomeControls: (controls: HomeNavControls | null) => void;
  transitionState: SuitTransitionState;
  isTransitioning: boolean;
}

const SuitTransitionContext = createContext<SuitTransitionContextValue>({
  navigateWithTransition: () => {},
  signalSceneReady: () => {},
  registerHomeControls: () => {},
  transitionState: "idle",
  isTransitioning: false,
});

export function useSuitTransition() {
  return useContext(SuitTransitionContext);
}

const DISSOLVE_OUT_MS = 380;
const DISSOLVE_IN_MS = 520;
const SAFETY_FALLBACK_MS = 2200;

export default function SuitTransitionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [state, setState] = useState<SuitTransitionState>("idle");
  const [homeControls, setHomeControls] = useState<HomeNavControls | null>(null);
  const [transitionMeta, setTransitionMeta] = useState({
    fromPath: "/",
    toPath: "/",
    tabDirection: 1,
  });

  const timersRef = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  const pendingTargetRef = useRef<{
    path: string;
    readyToReveal: boolean;
    sceneReady: boolean;
  } | null>(null);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      if (pendingTargetRef.current) {
        pendingTargetRef.current = null;
        clearTimers();
        setState("idle");
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      clearTimers();
    };
  }, [clearTimers]);

  const registerHomeControls = useCallback((controls: HomeNavControls | null) => {
    setHomeControls(controls);
  }, []);

  const finishArrival = useCallback(() => {
    pendingTargetRef.current = null;
    clearTimers();

    // Smooth holographic cross-dissolve reveal across all routes
    requestAnimationFrame(() => {
      setState("tab-dissolve-in");
      timersRef.current.push(setTimeout(() => setState("idle"), DISSOLVE_IN_MS));
    });
  }, [clearTimers]);

  const signalSceneReady = useCallback(() => {
    const pending = pendingTargetRef.current;
    if (!pending) return;
    pending.sceneReady = true;
    if (window.location.pathname === pending.path && pending.readyToReveal) {
      finishArrival();
    }
  }, [finishArrival]);

  useEffect(() => {
    const pending = pendingTargetRef.current;
    if (
      pending &&
      pathname === pending.path &&
      pending.readyToReveal &&
      pending.sceneReady
    ) {
      finishArrival();
    }
  }, [pathname, finishArrival]);

  const navigateWithTransition = useCallback(
    (targetPath: string) => {
      const targetBasePath = targetPath.split("?")[0] || "/";
      if (targetPath === pathname) return;
      clearTimers();

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReducedMotion) {
        router.push(targetPath);
        return;
      }

      const toHome = targetBasePath === "/";
      const waitForHomeScene = toHome && pathname !== "/";

      pendingTargetRef.current = {
        path: targetBasePath,
        readyToReveal: false,
        sceneReady: !waitForHomeScene,
      };
      setTransitionMeta({
        fromPath: pathname,
        toPath: targetBasePath,
        tabDirection: getVisorRouteDirection(pathname, targetBasePath),
      });
      setState("tab-dissolve-out");
      timersRef.current.push(
        setTimeout(() => {
          router.push(targetPath);
        }, DISSOLVE_OUT_MS),
        setTimeout(() => {
          if (!pendingTargetRef.current) return;
          pendingTargetRef.current.readyToReveal = true;
          if (
            window.location.pathname === targetBasePath &&
            pendingTargetRef.current.sceneReady
          ) {
            finishArrival();
          }
        }, DISSOLVE_OUT_MS + 10),
        // Safety fallback so cross-dissolve can never lock the veil
        setTimeout(() => {
          if (pendingTargetRef.current) {
            finishArrival();
          }
        }, SAFETY_FALLBACK_MS)
      );
    },
    [pathname, router, clearTimers, finishArrival]
  );

  // Pre-mounted GPU-composited styles for zero mount latency and crisp ~260ms holographic cross-dissolve
  const dissolveOpacity = state === "tab-dissolve-out" ? 1 : 0;
  const dissolveTransition =
    state === "tab-dissolve-out"
      ? `opacity ${DISSOLVE_OUT_MS}ms ease-in`
      : state === "tab-dissolve-in"
      ? `opacity ${DISSOLVE_IN_MS}ms ease-out`
      : "none";

  return (
    <SuitTransitionContext.Provider
      value={{
        navigateWithTransition,
        signalSceneReady,
        registerHomeControls,
        transitionState: state,
        isTransitioning: state !== "idle",
      }}
    >
      {/* SINGLE PERSISTENT TOP-ANCHORED NAVBAR ACROSS ALL ROUTES (Mounted first for natural keyboard Tab order) */}
      <Navbar
        onReplayIntro={homeControls?.onReplayIntro}
        onNavigateScene={homeControls?.onNavigateScene}
        activeSectorIndex={homeControls?.activeSectorIndex}
      />

      {/* Page Content + Toggleable Visor HUD Tab Transition */}
      {ENABLE_VISOR_PANEL_ANIMATIONS ? (
        <VisorPanelTransition
          transitionState={state}
          fromPath={transitionMeta.fromPath}
          toPath={transitionMeta.toPath}
          tabDirection={transitionMeta.tabDirection}
        >
          {children}
        </VisorPanelTransition>
      ) : (
        <>
          {children}
          {/* Fallback Plain Holographic Cross-Dissolve Overlay */}
          <div
            aria-hidden="true"
            className="fixed inset-0 z-[44] pointer-events-none bg-[#030b0d]/82 will-change-[opacity]"
            style={{
              opacity: dissolveOpacity,
              transition: dissolveTransition,
              backfaceVisibility: "hidden",
              backgroundImage:
                "radial-gradient(ellipse at 50% 48%, rgba(45,212,191,0.12) 0%, rgba(3,11,13,0.92) 70%)",
            }}
          />
        </>
      )}
    </SuitTransitionContext.Provider>
  );
}
