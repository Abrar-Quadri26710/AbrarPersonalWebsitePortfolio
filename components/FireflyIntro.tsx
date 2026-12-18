"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createPortal } from "react-dom";

interface FireflyIntroProps {
  onComplete?: () => void;
  forcePlay?: boolean;
}

// Plays once on initial website load, never when returning to "/" via client navigation
let hasPlayedIntroOnLoad = false;

export default function FireflyIntro({ onComplete, forcePlay = false }: FireflyIntroProps) {
  const [phase, setPhase] = useState<"idle" | "ignite" | "combust" | "dissolve" | "done">(() =>
    !forcePlay && hasPlayedIntroOnLoad ? "done" : "idle"
  );
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const didOpenFocusRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const restoreFocus = useCallback(() => {
    requestAnimationFrame(() => {
      if (previouslyFocusedRef.current && previouslyFocusedRef.current.isConnected) {
        previouslyFocusedRef.current.focus({ preventScroll: true });
      } else {
        document.getElementById("main-content")?.focus({ preventScroll: true });
      }
      previouslyFocusedRef.current = null;
    });
  }, []);

  const skipIntro = useCallback(() => {
    setPhase("done");
    onCompleteRef.current?.();
    restoreFocus();
  }, [restoreFocus]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      hasPlayedIntroOnLoad = true;
      if (!forcePlay) {
        setPhase("done");
        onCompleteRef.current?.();
        return;
      }
      setPhase("combust");
      const tReduced = setTimeout(() => {
        setPhase("done");
        onCompleteRef.current?.();
        restoreFocus();
      }, 500);
      return () => clearTimeout(tReduced);
    }

    // Play only on initial website load unless explicitly replayed
    if (!forcePlay && hasPlayedIntroOnLoad) {
      setPhase("done");
      return;
    }

    hasPlayedIntroOnLoad = true;

    // Deliberate, cinematic 3.45s sequence (always skippable via click or Esc)
    setPhase("idle");
    const t0 = setTimeout(() => setPhase("ignite"), 380);
    const t1 = setTimeout(() => setPhase("combust"), 1280);
    const t2 = setTimeout(() => setPhase("dissolve"), 2720);
    const t3 = setTimeout(() => {
      setPhase("done");
      onCompleteRef.current?.();
      restoreFocus();
    }, 3450);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [forcePlay, restoreFocus]);

  // Canvas ember particles drifting across the orbital horizon (skipped under prefers-reduced-motion)
  useEffect(() => {
    if (phase === "done") return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    interface Ember {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      alpha: number;
      maxLife: number;
      life: number;
      color: string;
    }

    const embers: Ember[] = [];
    const colors = [
      "rgba(94, 234, 212, ", // Teal
      "rgba(45, 212, 191, ", // Cyan
      "rgba(251, 191, 36, ", // Warm Amber
      "rgba(245, 158, 11, ", // Deep Gold
    ];

    const spawnEmbers = (count: number) => {
      for (let i = 0; i < count; i++) {
        const isWide = Math.random() > 0.25;
        embers.push({
          x: width / 2 + (Math.random() - 0.5) * (isWide ? width * 0.88 : 140),
          y: height / 2 + (Math.random() - 0.5) * (isWide ? height * 0.35 : 50),
          vx: (Math.random() - 0.5) * (phase === "combust" ? 3.2 : 1.8),
          vy: -Math.random() * (phase === "combust" ? 2.8 : 1.6) - 0.45,
          size: Math.random() * 2.4 + 0.9,
          alpha: Math.random() * 0.78 + 0.22,
          life: 0,
          maxLife: Math.random() * 85 + 55,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    let tick = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      tick++;
      if (phase === "idle" && tick % 6 === 0) spawnEmbers(2);
      if (phase === "ignite" && tick % 3 === 0) spawnEmbers(3);
      if (phase === "combust" && tick % 2 === 0) spawnEmbers(5);
      if (phase === "dissolve" && tick % 6 === 0) spawnEmbers(2);

      for (let i = embers.length - 1; i >= 0; i--) {
        const p = embers[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life++;

        const currentAlpha = p.alpha * (1 - p.life / p.maxLife);
        if (p.life >= p.maxLife || currentAlpha <= 0) {
          embers.splice(i, 1);
          continue;
        }

        ctx.fillStyle = `${p.color}${currentAlpha})`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, [phase]);

  const isOpen = mounted && phase !== "done";

  // Sync introOpen flag + attach Tab/Escape modal trap strictly while open
  useEffect(() => {
    document.documentElement.dataset.introOpen = isOpen ? "true" : "false";

    if (isOpen && !didOpenFocusRef.current) {
      didOpenFocusRef.current = true;
      previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
      skipBtnRef.current?.focus({ preventScroll: true });
    } else if (!isOpen) {
      didOpenFocusRef.current = false;
    }

    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        skipIntro();
      } else if (e.key === "Tab") {
        e.preventDefault();
        skipBtnRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, skipIntro]);

  useEffect(() => {
    return () => {
      delete document.documentElement.dataset.introOpen;
    };
  }, []);

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Opening animation"
      onClick={skipIntro}
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-[#020504] cursor-pointer select-none overflow-hidden transition-all duration-700 ease-out ${
        phase === "dissolve"
          ? "opacity-0 scale-[1.03] pointer-events-none"
          : "opacity-100 scale-100"
      }`}
    >
      {/* Bespoke Nano Banana Deep-Space Orbital Nebula Backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-cover bg-center transition-all duration-[1400ms] ease-out ${
          phase === "idle"
            ? "opacity-30 scale-110"
            : phase === "ignite"
            ? "opacity-80 scale-105"
            : "opacity-95 scale-100"
        }`}
        style={{ backgroundImage: "url('/textures/intro-backdrop.jpg')" }}
      />

      {/* Atmospheric Center Contrast Vignette & Radial Glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ${
          phase === "combust" ? "opacity-100" : "opacity-65"
        }`}
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(45,212,191,0.12) 0%, rgba(2,5,4,0.42) 48%, rgba(2,5,4,0.88) 100%)",
        }}
      />

      {/* Curved Optical Visor Arcs (Mecha-visor inspiration without SAM terminology) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute inset-0 h-full w-full transition-all duration-1000 ease-out ${
          phase === "ignite"
            ? "opacity-55 scale-[1.02]"
            : phase === "combust"
            ? "opacity-90 scale-100"
            : "opacity-0 scale-105"
        }`}
        fill="none"
      >
        <path
          d="M 68 100 Q 16 450 68 800"
          stroke="rgba(94,234,212,0.52)"
          strokeWidth="1.4"
        />
        <path
          d="M 1372 100 Q 1424 450 1372 800"
          stroke="rgba(94,234,212,0.52)"
          strokeWidth="1.4"
        />
        <path
          d="M 56 146 L 80 162 M 1384 146 L 1360 162 M 56 754 L 80 738 M 1384 754 L 1360 738"
          stroke="rgba(251,191,36,0.72)"
          strokeWidth="1.6"
        />
      </svg>

      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />

      {/* Skip button */}
      <button
        ref={skipBtnRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          skipIntro();
        }}
        className="absolute bottom-8 right-8 z-20 min-h-[44px] min-w-[44px] inline-flex items-center justify-center text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-teal-100 hover:text-white px-4 py-2 bg-[#030a08]/90 border border-teal-400/50 hover:border-amber-300/75 rounded-sm transition-colors cursor-pointer backdrop-blur-md"
      >
        Skip [ESC]
      </button>

      {/* Optical Alignment Frame */}
      <div
        aria-hidden="true"
        className={`absolute inset-6 md:inset-12 pointer-events-none transition-all duration-1000 ease-out ${
          phase === "combust" ? "opacity-90 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-teal-400/80" />
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-teal-400/80" />
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-teal-400/80" />
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-teal-400/80" />

        <div className="absolute top-0 left-12 text-[11px] tracking-[0.26em] font-mono text-teal-200/90 uppercase">
          ORBITAL PORTFOLIO // 01
        </div>
        <div className="absolute bottom-0 left-12 text-[11px] tracking-[0.26em] font-mono text-amber-300/90 uppercase">
          FULL-STACK · NETWORKS · SECURITY
        </div>
      </div>

      {/* Center Cinematic Ignition & Identity Reveal */}
      <div className="relative flex flex-col items-center justify-center px-6 text-center">
        {/* Concentric Rotating Orbital Halo Ring */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute w-56 h-56 sm:w-72 sm:h-72 rounded-full border border-dashed border-teal-300/25 motion-safe:animate-[spin_24s_linear_infinite] transition-all duration-1000 ${
            phase === "combust" ? "opacity-100 scale-100" : "opacity-0 scale-75"
          }`}
        />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full border border-amber-300/20 transition-all duration-1000 ${
            phase === "combust" ? "opacity-100 scale-100" : "opacity-0 scale-50"
          }`}
        />

        {/* Pre-ignition Core Spark */}
        <div
          aria-hidden="true"
          className={`relative transition-all duration-700 ease-out ${
            phase === "idle"
              ? "scale-100 opacity-100"
              : phase === "ignite"
              ? "scale-150 opacity-95"
              : "scale-[22] opacity-0"
          }`}
        >
          <div className="w-3 h-3 rounded-full bg-teal-200 shadow-[0_0_24px_#5eead4]" />
          <div className="absolute inset-0 -m-3 rounded-full border border-teal-300/65 motion-safe:animate-ping" />
        </div>

        {/* Slow Sweeping Anamorphic Teal-to-Amber Ignition Beam */}
        <div
          aria-hidden="true"
          className={`absolute pointer-events-none rounded-full transition-all duration-1000 ease-out ${
            phase === "ignite"
              ? "w-[88vw] h-[2px] opacity-100 bg-gradient-to-r from-transparent via-teal-200 to-transparent shadow-[0_0_28px_rgba(94,234,212,0.9)]"
              : phase === "combust"
              ? "w-[100vw] h-[1px] opacity-50 bg-gradient-to-r from-transparent via-amber-300/90 to-transparent"
              : "w-0 h-[2px] opacity-0"
          }`}
        />

        {/* Identity Lock-In */}
        <div
          className={`relative z-10 flex flex-col items-center gap-2.5 transition-all duration-900 ease-out ${
            phase === "combust"
              ? "opacity-100 translate-y-0 scale-100"
              : "opacity-0 translate-y-4 scale-95"
          }`}
        >
          <span className="text-[11px] sm:text-xs tracking-[0.38em] font-mono uppercase text-amber-300 font-medium">
            Software Engineer
          </span>
          <div className="relative overflow-hidden px-3 py-1 rounded-lg glass-sheen">
            <span className="text-4xl sm:text-6xl font-extrabold tracking-[0.14em] uppercase font-sans text-white drop-shadow-[0_0_32px_rgba(94,234,212,0.5)]">
              ABRAR QUADRI
            </span>
          </div>
          <span className="mt-0.5 h-px w-36 bg-gradient-to-r from-transparent via-teal-300/85 to-transparent" />
          <span className="text-[11px] font-mono uppercase tracking-[0.24em] text-teal-100/85">
            Full-Stack · Systems · Security
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
