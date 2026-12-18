"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import SamTabChrome from "@/components/SamTabChrome";
import { useSuitTransition } from "@/components/SuitTransitionProvider";
import {
  FaPlay,
  FaPause,
  FaVolumeUp,
  FaVolumeMute,
  FaSlidersH,
  FaFire,
  FaRedo,
  FaArrowRight,
  FaChevronDown,
} from "react-icons/fa";

interface DialogueChoice {
  label: string;
  response: string;
}

interface DialogueState {
  speaker: "ENTRY" | "CHECK-IN" | "AMBIENT";
  step: number;
  text: string;
  type: "BOOT" | "PROMPT" | "RESPONSE" | "END";
  choices: DialogueChoice[] | null;
}

const LOUNGE_PROMPT: { text: string; choices: DialogueChoice[] } = {
  text: "Take a second off the clock. What brought you by today?",
  choices: [
    {
      label: "Reviewing your portfolio",
      response:
        "Appreciate you taking the time. Everything on the Projects page has source links or a walkthrough—and I'm always happy to talk through the details over email.",
    },
    {
      label: "Just needed a quick break",
      response:
        "Fair enough—tabs pile up fast. Grab a cup of tea, leave the ambient loop running in the background if you want, and hang out as long as you need.",
    },
    {
      label: "Checking out the lighting & audio",
      response:
        "Everything's up in the Controls menu—Jade or Ember lighting plus the volume slider. Built this page mostly as a calm CSS and ambient audio side room.",
    },
  ],
};

const INITIAL_DIALOGUE: DialogueState = {
  speaker: "ENTRY",
  step: 1,
  text: "A quiet corner of the site if you want a breather between tabs. Background audio is off by default.",
  type: "BOOT",
  choices: null,
};

export default function Relax() {
  const { navigateWithTransition } = useSuitTransition();

  const [dialogue, setDialogue] = useState<DialogueState>(INITIAL_DIALOGUE);
  const [displayedText, setDisplayedText] = useState(INITIAL_DIALOGUE.text);
  const [isTyping, setIsTyping] = useState(false);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.4);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [isCozyMode, setIsCozyMode] = useState(false);
  const [showSettingsDrawer, setShowSettingsDrawer] = useState(false);
  const settingsBtnRef = useRef<HTMLButtonElement>(null);
  const typingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Typewriter effect (instant under prefers-reduced-motion; skippable on click/Enter)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }

    if (prefersReducedMotion) {
      setDisplayedText(dialogue.text);
      setIsTyping(false);
      return;
    }

    let i = 0;
    const textToType = dialogue.text;
    setIsTyping(true);
    setDisplayedText("");

    typingIntervalRef.current = setInterval(() => {
      i += 2;
      if (i >= textToType.length) {
        if (typingIntervalRef.current) {
          clearInterval(typingIntervalRef.current);
          typingIntervalRef.current = null;
        }
        setDisplayedText(textToType);
        setIsTyping(false);
      } else {
        setDisplayedText(textToType.slice(0, i));
      }
    }, 26);

    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
      }
    };
  }, [dialogue]);

  const finishTypingImmediately = useCallback(() => {
    if (!isTyping) return;
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
    setDisplayedText(dialogue.text);
    setIsTyping(false);
  }, [isTyping, dialogue.text]);

  // Sync audio element volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Escape closes Ambient Controls popover and returns focus
  useEffect(() => {
    if (!showSettingsDrawer) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setShowSettingsDrawer(false);
        settingsBtnRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showSettingsDrawer]);

  const startAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    setAudioError(null);
    audio
      .play()
      .then(() => {
        setIsMusicPlaying(true);
        setAudioError(null);
      })
      .catch(() => {
        setIsMusicPlaying(false);
        setAudioError("Audio playback was blocked by your browser — tap Play to retry.");
      });
  }, [volume]);

  const toggleMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMusicPlaying) {
      audio.pause();
      setIsMusicPlaying(false);
      setAudioError(null);
    } else {
      startAudio();
    }
  }, [isMusicPlaying, startAudio]);

  const handleEnterLounge = (withAudioAndEmber: boolean) => {
    if (withAudioAndEmber) {
      setIsCozyMode(true);
      startAudio();
    }
    setDialogue({
      speaker: "CHECK-IN",
      step: 2,
      text: LOUNGE_PROMPT.text,
      type: "PROMPT",
      choices: LOUNGE_PROMPT.choices,
    });
  };

  const handleChoice = (choice: DialogueChoice) => {
    setDialogue({
      speaker: "CHECK-IN",
      step: 2,
      text: choice.response,
      type: "RESPONSE",
      choices: null,
    });
  };

  const handleAdvance = () => {
    if (isTyping) {
      finishTypingImmediately();
      return;
    }
    if (dialogue.type === "RESPONSE") {
      setDialogue({
        speaker: "AMBIENT",
        step: 3,
        text: "Ambient mode is open. Controls are in the top right whenever you want to tweak lighting or audio.",
        type: "END",
        choices: null,
      });
    }
  };

  const handleRestart = () => {
    setDialogue({
      speaker: "CHECK-IN",
      step: 2,
      text: LOUNGE_PROMPT.text,
      type: "PROMPT",
      choices: LOUNGE_PROMPT.choices,
    });
  };

  const canAdvanceConsole = isTyping || dialogue.type === "RESPONSE";
  const orbActive = dialogue.speaker !== "ENTRY" || isCozyMode || isMusicPlaying;

  // Dynamic Jade / Ember palette tokens across the entire page (including Ambient Controls)
  const accentText = isCozyMode ? "text-amber-300" : "text-teal-300";
  const accentBorder = isCozyMode ? "border-amber-400/45" : "border-teal-400/40";
  const accentRing = isCozyMode
    ? "focus-visible:ring-amber-300"
    : "focus-visible:ring-teal-300";
  const accentSlider = isCozyMode ? "accent-amber-400" : "accent-teal-400";
  const activePill = isCozyMode
    ? "border-amber-400/70 bg-amber-950/70 text-amber-200 font-semibold"
    : "border-teal-400/70 bg-teal-950/70 text-teal-200 font-semibold";

  const volumePercent = Math.round(volume * 100);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-[#020504] text-neutral-200 font-sans selection:bg-amber-300 selection:text-neutral-950 overflow-x-hidden relative flex flex-col justify-between pt-[72px] sm:pt-[80px] pb-8 md:pb-10 px-4 sm:px-8 focus:outline-none"
    >
      {/* Audio element with preload="none" to avoid premature bandwidth/ERR_ABORTED on load */}
      <audio ref={audioRef} src="/lounge.mp3" loop preload="none" />

      {/* Unified Orbital Visor Frame & Cosmic Nebula Backdrop (telemetry strip disabled so top-right stays clean) */}
      <SamTabChrome
        subsystemCode="LOUNGE"
        subsystemLabel="AMBIENT SANCTUARY"
        statusText={isCozyMode ? "EMBER LIGHTING" : "JADE LIGHTING"}
        tone={isCozyMode ? "amber" : "emerald"}
        showTelemetryStrip={false}
      />

      {/* ===================================================================== */}
      {/* TOP BAR: SEMANTIC H1 + COLLAPSIBLE AMBIENT CONTROLS (ZERO OVERLAP)    */}
      {/* ===================================================================== */}
      <div className="relative z-30 w-full max-w-5xl mx-auto flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-base sm:text-lg font-bold tracking-tight text-white leading-tight">
            Orbital Lounge
          </h1>
          <p className="text-xs font-mono text-neutral-300 mt-0.5">
            Ambient Break · {isCozyMode ? "Ember" : "Jade"} ·{" "}
            {isMusicPlaying ? "Audio On" : "Muted"}
          </p>
        </div>

        {/* Collapsible Ambient Controls Popover */}
        <div className="relative shrink-0">
          <button
            ref={settingsBtnRef}
            type="button"
            onClick={() => setShowSettingsDrawer((prev) => !prev)}
            aria-expanded={showSettingsDrawer}
            aria-controls="lounge-controls-panel"
            className={`inline-flex items-center gap-2 min-h-[44px] lg:min-h-0 px-3.5 py-2 rounded-sm border bg-[#030908]/88 backdrop-blur-md font-mono text-xs uppercase tracking-[0.12em] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${accentBorder} ${accentText} ${accentRing} hover:bg-white/[0.06]`}
          >
            <FaSlidersH aria-hidden="true" size={12} />
            <span>Controls</span>
            <FaChevronDown
              aria-hidden="true"
              size={10}
              className={`transition-transform duration-200 motion-reduce:transition-none ${
                showSettingsDrawer ? "rotate-180" : ""
              }`}
            />
          </button>

          {showSettingsDrawer && (
            <div
              id="lounge-controls-panel"
              role="region"
              aria-label="Ambient lounge controls"
              className={`absolute right-0 mt-2 w-[min(calc(100vw-2rem),20rem)] rounded-sm border bg-[#030908]/95 backdrop-blur-xl shadow-[0_16px_44px_rgba(0,0,0,0.75)] p-4 space-y-4 font-mono ${accentBorder}`}
            >
              {/* Audio Channel Control */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs uppercase tracking-wider text-neutral-200">
                      Ambient Audio
                    </span>
                    <span className="block text-[11px] text-neutral-400">
                      Loop · Orbital Drift
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={toggleMusic}
                    aria-pressed={isMusicPlaying}
                    aria-label={isMusicPlaying ? "Mute ambient audio" : "Play ambient audio"}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-[34px] px-3 py-1.5 border rounded-sm text-xs uppercase tracking-wider cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${accentRing} ${
                      isMusicPlaying
                        ? activePill
                        : "border-white/20 bg-neutral-900/70 text-neutral-200 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {isMusicPlaying ? (
                      <>
                        <FaVolumeUp aria-hidden="true" size={12} />
                        <span>Playing</span>
                      </>
                    ) : (
                      <>
                        <FaVolumeMute aria-hidden="true" size={12} />
                        <span>Muted</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Volume Slider with Live Percentage Readout */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-neutral-300">
                    <label htmlFor="lounge-volume-slider">Volume</label>
                    <span className="tabular-nums font-semibold">{volumePercent}%</span>
                  </div>
                  <div className="flex items-center min-h-[44px] lg:min-h-[28px]">
                    <input
                      id="lounge-volume-slider"
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      aria-label="Ambient Audio Volume"
                      aria-valuetext={`${volumePercent}%`}
                      className={`w-full h-2 bg-neutral-800 rounded-lg cursor-pointer ${accentSlider}`}
                    />
                  </div>
                </div>

                {audioError && (
                  <p role="alert" className="text-xs font-sans text-amber-300 leading-snug">
                    {audioError}
                  </p>
                )}
              </div>

              {/* Ambient Lighting Mode */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs uppercase tracking-wider text-neutral-200">
                  Lighting
                </span>
                <div
                  role="group"
                  aria-label="Ambient lighting mode"
                  className="flex items-center gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setIsCozyMode(false)}
                    aria-pressed={!isCozyMode}
                    className={`inline-flex items-center justify-center min-h-[44px] min-w-[44px] lg:min-h-[34px] px-3 py-1.5 text-xs uppercase tracking-wider border rounded-sm cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-300 ${
                      !isCozyMode
                        ? "border-teal-400 bg-teal-950/75 text-teal-200 font-semibold"
                        : "border-white/15 text-neutral-300 hover:border-white/35 hover:text-white"
                    }`}
                  >
                    Jade
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCozyMode(true)}
                    aria-pressed={isCozyMode}
                    className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] lg:min-h-[34px] px-3 py-1.5 text-xs uppercase tracking-wider border rounded-sm cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300 ${
                      isCozyMode
                        ? "border-amber-400 bg-amber-950/75 text-amber-200 font-semibold"
                        : "border-white/15 text-neutral-300 hover:border-white/35 hover:text-white"
                    }`}
                  >
                    <FaFire aria-hidden="true" size={10} />
                    <span>Ember</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================================================================== */}
      {/* CENTER STAGE: ORBITAL CORE ORB (NORMAL FLEX FLOW — ZERO OVERLAP)      */}
      {/* ===================================================================== */}
      <div
        aria-hidden="true"
        className="relative z-10 flex-1 flex flex-col items-center justify-center py-6 sm:py-8 pointer-events-none"
      >
        <div className="flex flex-col items-center scale-90 sm:scale-100">
          <div
            className={`w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center border transition-all duration-[1800ms] motion-reduce:transition-none ease-in-out relative ${
              orbActive ? "motion-safe:animate-pulse" : ""
            }`}
            style={{
              backgroundColor: orbActive
                ? isCozyMode
                  ? "rgba(251,191,36,0.14)"
                  : "rgba(45,212,191,0.12)"
                : "rgba(31,41,55,0.16)",
              borderColor: orbActive
                ? isCozyMode
                  ? "rgba(251,191,36,0.55)"
                  : "rgba(45,212,191,0.55)"
                : "rgba(148,163,184,0.35)",
              boxShadow: orbActive
                ? isCozyMode
                  ? "0 0 110px 18px rgba(245,158,11,0.30)"
                  : "0 0 85px rgba(45,212,191,0.32)"
                : "0 0 36px rgba(94,234,212,0.08)",
            }}
          >
            {/* Outer Rotating Orbital Ring */}
            <div
              className={`absolute -inset-4 rounded-full border border-dashed motion-safe:animate-[spin_22s_linear_infinite] ${
                isCozyMode ? "border-amber-400/35" : "border-teal-400/35"
              }`}
            />
            <div
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full transition-all duration-[1800ms] motion-reduce:transition-none ease-in-out"
              style={{
                backgroundColor: orbActive
                  ? isCozyMode
                    ? "#fcd34d"
                    : "#2dd4bf"
                  : "#64748b",
                boxShadow: orbActive
                  ? isCozyMode
                    ? "0 0 40px #fbbf24"
                    : "0 0 32px #2dd4bf"
                  : "none",
              }}
            />
          </div>

          {/* Ambient Audio / Voice Visualizer Bars */}
          <div className="mt-7 flex gap-1.5 items-end h-7 opacity-70">
            {[1, 2, 3, 4, 5, 4, 3, 2, 1].map((bar, i) => (
              <div
                key={i}
                className="w-1 rounded-full transition-all duration-300 motion-reduce:transition-none"
                style={{
                  backgroundColor: isCozyMode ? "#fcd34d" : "#2dd4bf",
                  height:
                    isTyping && dialogue.speaker === "CHECK-IN"
                      ? `${10 + ((i * 19 + displayedText.length * 7) % 18)}px`
                      : isMusicPlaying
                      ? `${8 + ((i * 7 + bar * 3) % 16)}px`
                      : `${bar * 3.5}px`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* BOTTOM STAGE: ACCESSIBLE LOUNGE DIALOGUE & OPT-IN ACTIONS             */}
      {/* ===================================================================== */}
      <div className="relative z-20 w-full max-w-3xl mx-auto">
        {/* Dialogue Choices (Step 2) */}
        {!isTyping && dialogue.choices && (
          <div
            role="group"
            aria-label="Conversation choices"
            className="flex flex-col gap-2.5 items-end mb-6"
          >
            {dialogue.choices.map((choice, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleChoice(choice)}
                className={`group relative min-h-[44px] border py-2.5 px-5 rounded-sm text-right transition-all duration-200 cursor-pointer ${accentBorder} hover:border-white/75 bg-[#030908]/88 backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 ${accentRing}`}
              >
                <span className="text-xs sm:text-sm font-mono text-neutral-100 group-hover:text-white transition-colors">
                  {choice.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Main Lounge Dialogue Console */}
        <div
          role={canAdvanceConsole ? "button" : undefined}
          tabIndex={canAdvanceConsole ? 0 : undefined}
          onClick={canAdvanceConsole ? handleAdvance : undefined}
          onKeyDown={
            canAdvanceConsole
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleAdvance();
                  }
                }
              : undefined
          }
          aria-label={
            isTyping
              ? "Reveal full message"
              : dialogue.type === "RESPONSE"
              ? "Continue to ambient standby"
              : undefined
          }
          className={`relative rounded-sm p-5 md:p-7 backdrop-blur-md transition-all duration-[1400ms] motion-reduce:transition-none shadow-[0_12px_40px_rgba(0,0,0,0.65)] border focus-visible:outline-none focus-visible:ring-2 ${accentRing} ${
            canAdvanceConsole ? "cursor-pointer" : "cursor-default"
          }`}
          style={{
            background: isCozyMode
              ? "linear-gradient(to bottom, rgba(46, 20, 10, 0.88), rgba(16, 7, 4, 0.95))"
              : "linear-gradient(to bottom, rgba(4, 14, 12, 0.88), rgba(2, 6, 5, 0.95))",
            borderColor: orbActive
              ? isCozyMode
                ? "rgba(251, 191, 36, 0.5)"
                : "rgba(45, 212, 191, 0.45)"
              : "rgba(148, 163, 184, 0.35)",
          }}
        >
          {/* Speaker & Step Header Pill */}
          <div
            className="absolute -top-3 left-4 md:left-6 border px-3 py-0.5 rounded-sm bg-[#020605] flex items-center gap-2"
            style={{
              borderColor: isCozyMode
                ? "rgba(251, 191, 36, 0.5)"
                : "rgba(45, 212, 191, 0.45)",
            }}
          >
            <span
              className="text-[11px] font-mono font-bold tracking-[0.18em] uppercase"
              style={{
                color: isCozyMode ? "#fcd34d" : "#5eead4",
              }}
            >
              LOUNGE // {dialogue.speaker}
            </span>
            <span className="text-[11px] font-mono text-neutral-400 tabular-nums">
              {dialogue.step} / 3
            </span>
          </div>

          {/* Live Dialogue Text */}
          <div className="min-h-[56px] md:min-h-[64px] mt-1">
            <p
              aria-live="polite"
              className="text-sm md:text-lg text-neutral-100 leading-relaxed font-sans"
            >
              {displayedText}
            </p>
          </div>

          {/* Step 1 (BOOT): Explicit Opt-In Audio / Quiet Entry Actions */}
          {dialogue.type === "BOOT" && !isTyping && (
            <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEnterLounge(true);
                }}
                className="inline-flex items-center gap-2 min-h-[44px] lg:min-h-0 px-4 py-2 border border-transparent bg-gradient-to-r from-teal-400 via-emerald-300 to-amber-300 text-neutral-950 font-mono text-xs font-bold uppercase tracking-wider rounded-sm hover:brightness-110 transition-all cursor-pointer"
              >
                <FaPlay aria-hidden="true" size={10} />
                <span>Turn on Audio &amp; Warm Glow</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleEnterLounge(false);
                }}
                className="inline-flex items-center gap-2 min-h-[44px] lg:min-h-0 px-4 py-2 border border-white/20 bg-white/[0.04] text-neutral-100 hover:border-teal-300/60 hover:text-white font-mono text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
              >
                <FaVolumeMute aria-hidden="true" size={11} />
                <span>Stay Quiet</span>
              </button>
            </div>
          )}

          {/* Step 2 (RESPONSE): Inline Clickable Continue Cue */}
          {!isTyping && dialogue.type === "RESPONSE" && (
            <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-end">
              <span
                className={`inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-semibold ${accentText}`}
              >
                <span>Continue</span>
                <FaPlay
                  aria-hidden="true"
                  size={10}
                  className="motion-safe:animate-bounce"
                />
              </span>
            </div>
          )}

          {/* Step 3 (END): Ambient Standby Controls + Graceful Portfolio Exit */}
          {!isTyping && dialogue.type === "END" && (
            <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={toggleMusic}
                  aria-pressed={isMusicPlaying}
                  className={`inline-flex items-center gap-2 min-h-[44px] lg:min-h-0 px-3.5 py-2 border rounded-sm font-mono text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                    isMusicPlaying
                      ? activePill
                      : "border-white/20 bg-white/[0.04] text-neutral-100 hover:border-white/45"
                  }`}
                >
                  {isMusicPlaying ? (
                    <>
                      <FaPause aria-hidden="true" size={10} />
                      <span>Pause Audio</span>
                    </>
                  ) : (
                    <>
                      <FaPlay aria-hidden="true" size={10} />
                      <span>Play Audio</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3.5 py-2 border border-white/15 bg-black/40 text-neutral-200 hover:text-white hover:border-white/40 font-mono text-xs uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
                >
                  <FaRedo aria-hidden="true" size={10} />
                  <span>Restart</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/projects"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/projects");
                  }}
                  className={`inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3.5 py-2 border rounded-sm font-mono text-xs uppercase tracking-wider transition-colors ${accentBorder} ${accentText} hover:text-white hover:border-white/60`}
                >
                  <span>All Projects</span>
                  <FaArrowRight aria-hidden="true" size={10} />
                </Link>
                <Link
                  href="/?sector=4"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateWithTransition("/?sector=4");
                  }}
                  className="inline-flex items-center gap-1.5 min-h-[44px] lg:min-h-0 px-3.5 py-2 border border-white/15 bg-black/40 text-neutral-200 hover:text-white hover:border-amber-300/60 font-mono text-xs uppercase tracking-wider rounded-sm transition-colors"
                >
                  <span>Contact</span>
                </Link>
              </div>
            </div>
          )}

          {/* Skip-typing hint while typing */}
          {isTyping && (
            <div className="mt-2 flex justify-end">
              <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400">
                Click or press Enter to reveal
              </span>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
