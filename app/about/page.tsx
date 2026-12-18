"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import SamTabChrome from "@/components/SamTabChrome";
import {
  FaTimes,
  FaSearchPlus,
  FaSearchMinus,
  FaSyncAlt,
  FaChevronLeft,
  FaChevronRight,
  FaShieldAlt,
  FaCode,
  FaGamepad,
  FaCompass,
  FaUtensils,
  FaFilm,
  FaTerminal,
} from "react-icons/fa";

interface MindNode {
  id: number;
  title: string;
  category: string;
  desc: string;
  x: number;
  y: number;
  z: number;
  size: number;
  iconKey: "code" | "shield" | "terminal" | "game" | "compass" | "food" | "film";
}

// ABOUT ME NODES
const mindNodes: MindNode[] = [
  { id: 1, title: "Hakka Noodles", category: "Food", desc: "Gotta love me some Hakka Noodles. It's been a childhood favorite of mine for over a decade now.", x: 25, y: 30, z: 250, size: 24, iconKey: "food" },
  { id: 2, title: "Full-Stack & Bubbles", category: "Active Project", desc: "I love the full-stack engineering process—connecting intuitive UI design with robust backend schemas and session security. Currently building Bubbles, an alternative topic-centric social network.", x: 65, y: 20, z: -300, size: 28, iconKey: "code" },
  { id: 3, title: "Cybersecurity & Networks", category: "Career Focus", desc: "Having completed my B.S. in Computer Science, I am actively seeking Software Engineering roles with a strong interest in networking and cybersecurity. Understanding packet flow, defense-in-depth, and secure communication channels makes building web platforms even more rewarding.", x: 45, y: 50, z: 400, size: 36, iconKey: "shield" },
  { id: 4, title: "Fighting Games", category: "Number One Time Sink", desc: "The number one hobby I like to do in my past time. Recognizing patterns, understanding spacing, timing, and frame data to defeat opponents. I love competitive atmospheres and competing in local tournaments.", x: 50, y: 30, z: 0, size: 44, iconKey: "game" },
  { id: 5, title: "Casual Sports", category: "Hobbies", desc: "Pretty much any sport I like to play for fun, something I gained an appreciation for as I got older. Right now I really enjoy playing table tennis and pool.", x: 75, y: 65, z: 100, size: 24, iconKey: "compass" },
  { id: 6, title: "Battlestation", category: "Decor", desc: "I love browsing battlestations and getting inspiration to make my development setup ergonomic, clean, and inspiring.", x: 15, y: 80, z: -200, size: 16, iconKey: "terminal" },
  { id: 7, title: "Code Geass", category: "Shows", desc: "Probably my favorite show of all time. I watched it in middle school and till today, it's still one of my most favorite narratives.", x: 85, y: 10, z: -100, size: 20, iconKey: "film" },
  { id: 8, title: "Mangos", category: "Fruits", desc: "Can I get a mango ice cream with a mango smoothie with a mango fruit tea and a side of mango lassi? Never enough mango.", x: 30, y: 70, z: 150, size: 18, iconKey: "food" },
  { id: 9, title: "Tea", category: "Beverages", desc: "Tea > Coffee. Something about it is so relaxing, coffee just gets me too jittery. If I want to focus, I'll brew a good cup of chai.", x: 60, y: 40, z: 0, size: 16, iconKey: "food" },
  { id: 10, title: "Traveling & Hiking", category: "Hobbies", desc: "I love traveling to new places and hiking, especially in mountainous regions. Some favorite spots include: Pikes Peak, Yellowstone, Virginia Beach, and the Smoky Mountains.", x: 50, y: 75, z: -150, size: 22, iconKey: "compass" },
  { id: 11, title: "Linux & Networking", category: "Systems & Security", desc: "Tinkering with Linux distros, terminal tools, and network configurations. Deepening my understanding of TCP/IP, DNS, socket programming, firewall rules, and POSIX system administration.", x: 20, y: 60, z: 200, size: 26, iconKey: "terminal" },
  { id: 12, title: "Strategy Games", category: "Game Preferences", desc: "I enjoy games that challenge you to think critically, balance resources, and plan ahead under changing conditions.", x: 70, y: 25, z: -50, size: 20, iconKey: "game" },
  { id: 13, title: "Web Foundations", category: "Origins", desc: "HTML was the first markup I learned back in high school. Bringing interfaces to life jump-started my journey into computer science and full-stack software development.", x: 40, y: 60, z: 300, size: 16, iconKey: "code" },
  { id: 14, title: "Film & Story Analysis", category: "Personality", desc: "I have an analytical eye when it comes to shows and movies. I love breaking down character arcs, cinematography, and narrative pacing.", x: 80, y: 50, z: -300, size: 18, iconKey: "film" },
  { id: 15, title: "Volleyball", category: "Sports", desc: "If I could name one sport I wish I had played earlier, it would be volleyball. Huge respect for the athleticism, court communication, and timing required.", x: 55, y: 85, z: 50, size: 22, iconKey: "compass" },
  { id: 16, title: "Landscape Photography", category: "Hobbies", desc: "I enjoy capturing nature and dramatic landscapes during my travels. Super selective about lighting, composition, and natural geometry.", x: 25, y: 50, z: -250, size: 16, iconKey: "compass" },
];

const emberParticles = [
  { left: "5%", delay: "0.2s", dur: "6s", size: "w-1.5 h-1.5", sway: "20px", type: "cyan" },
  { left: "12%", delay: "3.1s", dur: "5.5s", size: "w-2 h-2", sway: "-25px", type: "gold" },
  { left: "18%", delay: "1.5s", dur: "7s", size: "w-1.5 h-1.5", sway: "15px", type: "cyan" },
  { left: "25%", delay: "4.2s", dur: "6.2s", size: "w-1.5 h-1.5", sway: "-20px", type: "gold" },
  { left: "32%", delay: "0.8s", dur: "5.8s", size: "w-2 h-2", sway: "30px", type: "cyan" },
  { left: "40%", delay: "2.5s", dur: "6.5s", size: "w-1.5 h-1.5", sway: "-15px", type: "gold" },
  { left: "48%", delay: "1.1s", dur: "5.2s", size: "w-1.5 h-1.5", sway: "25px", type: "cyan" },
  { left: "55%", delay: "3.8s", dur: "6.8s", size: "w-2 h-2", sway: "-30px", type: "gold" },
  { left: "62%", delay: "0.5s", dur: "5.9s", size: "w-1.5 h-1.5", sway: "20px", type: "cyan" },
  { left: "70%", delay: "2.9s", dur: "6.1s", size: "w-1.5 h-1.5", sway: "-25px", type: "gold" },
  { left: "78%", delay: "1.8s", dur: "5.6s", size: "w-2 h-2", sway: "15px", type: "cyan" },
  { left: "85%", delay: "4.5s", dur: "6.4s", size: "w-1.5 h-1.5", sway: "-20px", type: "gold" },
  { left: "92%", delay: "0.3s", dur: "7.2s", size: "w-1.5 h-1.5", sway: "30px", type: "cyan" },
  { left: "98%", delay: "2.2s", dur: "5.7s", size: "w-2 h-2", sway: "-15px", type: "gold" },
];

function NodeIcon({ iconKey, className }: { iconKey: MindNode["iconKey"]; className?: string }) {
  switch (iconKey) {
    case "shield":
      return <FaShieldAlt aria-hidden="true" className={className} size={18} />;
    case "code":
      return <FaCode aria-hidden="true" className={className} size={18} />;
    case "terminal":
      return <FaTerminal aria-hidden="true" className={className} size={17} />;
    case "game":
      return <FaGamepad aria-hidden="true" className={className} size={19} />;
    case "food":
      return <FaUtensils aria-hidden="true" className={className} size={16} />;
    case "film":
      return <FaFilm aria-hidden="true" className={className} size={17} />;
    default:
      return <FaCompass aria-hidden="true" className={className} size={18} />;
  }
}

export default function About() {
  const [activeIndex, setActiveIndex] = useState(2); // Cybersecurity & Networks
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [view, setView] = useState({ panX: 0, panY: 0, rotX: 35, rotY: -15, zoom: 1.15 });
  const [isDragging, setIsDragging] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const dragInfo = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startView: { panX: 0, panY: 0, rotX: 35, rotY: -15, zoom: 1.15 },
    isRotating: false,
    isPanning: false,
  });

  const activeNode = mindNodes[activeIndex] ?? mindNodes[0];

  const stepNode = useCallback((delta: number) => {
    setActiveIndex((prev) => (prev + delta + mindNodes.length) % mindNodes.length);
    setIsPanelOpen(true);
  }, []);

  // Keyboard stepping (ArrowLeft / ArrowRight) & Escape to close panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.documentElement.dataset.navMenuOpen === "true") return;
      if (e.key === "Escape" && isPanelOpen) {
        setIsPanelOpen(false);
      } else if (e.key === "ArrowRight") {
        stepNode(1);
      } else if (e.key === "ArrowLeft") {
        stepNode(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPanelOpen, stepNode]);

  // Mouse Tracking for Optical Tracking Reticle
  useEffect(() => {
    const handleGlobalMove = (e: MouseEvent) => {
      setMousePos({
        x: e.clientX - window.innerWidth / 2,
        y: e.clientY - window.innerHeight / 2,
      });
    };
    window.addEventListener("mousemove", handleGlobalMove);
    return () => window.removeEventListener("mousemove", handleGlobalMove);
  }, []);

  // 3D Interactive Orbit & Pan Controls
  const handlePointerDown = (e: React.PointerEvent) => {
    if (
      (e.target as Element).closest(".ui-layer") ||
      (e.target as Element).closest(".node-layer")
    ) {
      return;
    }
    dragInfo.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      startView: view,
      isRotating: e.button === 0 && !e.shiftKey,
      isPanning: e.button === 2 || (e.button === 0 && e.shiftKey),
    };
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragInfo.current.active) return;
    const deltaX = e.clientX - dragInfo.current.startX;
    const deltaY = e.clientY - dragInfo.current.startY;

    if (dragInfo.current.isRotating) {
      setView((prev) => ({
        ...prev,
        rotX: Math.max(-80, Math.min(80, dragInfo.current.startView.rotX - deltaY * 0.4)),
        rotY: dragInfo.current.startView.rotY + deltaX * 0.4,
      }));
    } else if (dragInfo.current.isPanning) {
      setView((prev) => ({
        ...prev,
        panX: dragInfo.current.startView.panX + deltaX,
        panY: dragInfo.current.startView.panY + deltaY,
      }));
    }
  };

  const handlePointerUp = () => {
    dragInfo.current.active = false;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    if ((e.target as Element).closest(".ui-layer")) return;
    setView((prev) => ({
      ...prev,
      zoom: Math.min(Math.max(prev.zoom - e.deltaY * 0.002, 0.45), 2.8),
    }));
  };

  const resetViewport = () =>
    setView({ panX: 0, panY: 0, rotX: 35, rotY: -15, zoom: 1.15 });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen bg-[#020504] text-neutral-200 font-sans selection:bg-teal-400 selection:text-neutral-950 overflow-hidden relative focus:outline-none"
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes draw-hud { from { stroke-dashoffset: 4000; stroke-dasharray: 4000; } to { stroke-dashoffset: 0; stroke-dasharray: 4000; } }
        @keyframes hud-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes ember-rise {
          0% { transform: translateY(100vh) translateX(0px) scale(1); opacity: 0; }
          15% { opacity: 0.9; }
          85% { opacity: 0.8; }
          100% { transform: translateY(-40vh) translateX(var(--sway)) scale(0.4); opacity: 0; }
        }
        @keyframes holo-beam-rise {
          0% { transform: scaleY(0) scaleX(0.3); opacity: 0; }
          40% { transform: scaleY(1) scaleX(1); opacity: 0.95; }
          100% { transform: scaleY(1.15) scaleX(1.6); opacity: 0; }
        }
        @keyframes holo-scan-sweep {
          0% { top: 96%; opacity: 0; }
          15% { opacity: 1; }
          85% { opacity: 0.9; }
          100% { top: 8%; opacity: 0; }
        }
        @keyframes panel-reveal {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes drift-1 {
          0%, 100% { transform: translate(0px, 0px); }
          33% { transform: translate(14px, -22px); }
          66% { transform: translate(-22px, 14px); }
        }
        @keyframes drift-2 {
          0%, 100% { transform: translate(0px, 0px); }
          33% { transform: translate(-26px, 14px); }
          66% { transform: translate(18px, -18px); }
        }
        @keyframes drift-3 {
          0%, 100% { transform: translate(0px, 0px); }
          33% { transform: translate(18px, 22px); }
          66% { transform: translate(-14px, -26px); }
        }

        .hud-line-draw { animation: draw-hud 1.2s cubic-bezier(0.1, 0.8, 0.2, 1) forwards; }
        .hud-spin { animation: spin-slow 16s linear infinite; transform-origin: 0px 0px; }
        .hud-fade-in { animation: hud-fade 0.8s ease-out 0.3s forwards; opacity: 0; }
        .ember-anim { animation: ember-rise linear infinite; }
        .animate-panel-reveal { animation: panel-reveal 0.24s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .animate-drift-1 { animation: drift-1 14s ease-in-out infinite; transform-style: preserve-3d; }
        .animate-drift-2 { animation: drift-2 17s ease-in-out infinite; transform-style: preserve-3d; }
        .animate-drift-3 { animation: drift-3 19s ease-in-out infinite; transform-style: preserve-3d; }

        @media (prefers-reduced-motion: reduce) {
          .ember-anim,
          .hud-spin,
          .animate-drift-1,
          .animate-drift-2,
          .animate-drift-3,
          .animate-panel-reveal {
            animation: none !important;
          }
        }
      `,
        }}
      />

      {/* Bespoke Nano Banana Mindspace Backdrop */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
      >
        <div
          className="absolute inset-0 bg-cover bg-center opacity-85"
          style={{ backgroundImage: "url('/textures/about-mindspace.jpg')" }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse at 50% 42%, rgba(2,5,4,0.22) 0%, rgba(2,5,4,0.52) 62%, rgba(2,5,4,0.88) 100%)",
          }}
        />
      </div>

      {/* Unified Orbital Visor Frame (telemetry strip & default nebula disabled so Mindspace backdrop owns the stage) */}
      <SamTabChrome
        subsystemCode="ABOUT"
        subsystemLabel="ORBITAL MIND MAP"
        statusText="16 NODES ACTIVE"
        tone="emerald"
        showNebula={false}
        showTelemetryStrip={false}
      />

      {/* Subtle Bottom Emitter Glow */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 w-full h-[55vh] z-[12] pointer-events-none opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at bottom, rgba(45, 212, 191, 0.16) 0%, rgba(251, 191, 36, 0.06) 42%, transparent 78%)",
        }}
      />

      {/* Floating Firefly Combustion Embers */}
      <div aria-hidden="true" className="absolute inset-0 z-[15] pointer-events-none overflow-hidden">
        {emberParticles.map((ember, i) => {
          const isGold = ember.type === "gold";
          const bgClass = isGold ? "bg-amber-300" : "bg-teal-300";
          const shadowClass = isGold
            ? "0 0 12px 2px rgba(251, 191, 36, 0.85)"
            : "0 0 12px 2px rgba(45, 212, 191, 0.85)";
          return (
            <div
              key={`ember-${i}`}
              className={`absolute bottom-[-20px] rounded-full ember-anim ${ember.size} ${bgClass}`}
              style={
                {
                  left: ember.left,
                  animationDelay: ember.delay,
                  animationDuration: ember.dur,
                  "--sway": ember.sway,
                  boxShadow: shadowClass,
                } as React.CSSProperties
              }
            />
          );
        })}
      </div>

      {/* Optical Tracking Reticle (Follows Cursor) */}
      <div
        aria-hidden="true"
        key={`hud-reticle-${activeNode.id}`}
        className="fixed inset-0 z-[24] pointer-events-none hidden md:flex items-center justify-center mix-blend-screen overflow-hidden opacity-80"
      >
        <div
          className="absolute"
          style={{
            transform: `translate(${mousePos.x * 0.45}px, ${mousePos.y * 0.45}px)`,
            transition: "transform 0.3s ease-out",
          }}
        >
          <svg
            width="520"
            height="520"
            viewBox="-260 -260 520 520"
            className="opacity-55"
            style={{ filter: "drop-shadow(0 0 10px #fbbf24)" }}
          >
            <circle
              cx="0"
              cy="0"
              r="145"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1"
              className="hud-line-draw"
              opacity="0.45"
            />
          </svg>
        </div>
        <div
          className="absolute"
          style={{
            transform: `translate(${mousePos.x * 0.8}px, ${mousePos.y * 0.8}px)`,
            transition: "transform 0.15s ease-out",
          }}
        >
          <svg
            width="420"
            height="420"
            viewBox="-210 -210 420 420"
            className="opacity-75"
            style={{ filter: "drop-shadow(0 0 8px #2dd4bf)" }}
          >
            <circle
              cx="0"
              cy="0"
              r="88"
              fill="none"
              stroke="#2dd4bf"
              strokeWidth="1.5"
              strokeDasharray="24 14"
              className="hud-spin"
            />
            <path d="M -165 -72 L -195 -72 L -195 -42" fill="none" stroke="#2dd4bf" strokeWidth="2" className="hud-line-draw" />
            <path d="M 165 -72 L 195 -72 L 195 -42" fill="none" stroke="#2dd4bf" strokeWidth="2" className="hud-line-draw" />
            <path d="M -165 72 L -195 72 L -195 42" fill="none" stroke="#2dd4bf" strokeWidth="2" className="hud-line-draw" />
            <path d="M 165 72 L 195 72 L 195 42" fill="none" stroke="#2dd4bf" strokeWidth="2" className="hud-line-draw" />
          </svg>
        </div>
        <div
          className="absolute"
          style={{
            transform: `translate(${mousePos.x}px, ${mousePos.y}px)`,
            transition: "transform 0.05s linear",
          }}
        >
          <svg width="64" height="64" viewBox="-32 -32 64 64">
            <path d="M -14 0 L 14 0 M 0 -14 L 0 14" stroke="#2dd4bf" strokeWidth="2" className="hud-fade-in" />
          </svg>
        </div>
      </div>

      {/* --- UI STATIC LAYER (Cleanly anchored near bottom, no stale bottom-Navbar gap) --- */}
      <div className="ui-layer">
        {/* Bottom-Left Title & Status */}
        <div className="absolute left-5 md:left-12 bottom-6 md:bottom-8 z-30 pointer-events-none">
          <p className="text-amber-300 text-[11px] md:text-xs font-mono font-bold tracking-[0.2em] uppercase mb-1">
            Orbital Mind Map // Drag to Orbit
          </p>
          <h1 className="text-2xl md:text-5xl font-black tracking-tighter leading-[0.9] text-white uppercase">
            Inside
            <br />
            <span className="glass-hero-text">My Mind</span>
          </h1>
          <div className="mt-3 border border-teal-400/30 bg-[#030908]/85 backdrop-blur-md px-3 py-1.5 rounded-sm inline-flex items-center gap-2 pointer-events-auto">
            <p className="text-[11px] font-mono text-neutral-300 uppercase tracking-wider">
              Active Nodes:
              <span className="text-teal-300 font-bold ml-1.5 tabular-nums">
                {mindNodes.length}
              </span>
            </p>
          </div>
        </div>

        {/* Bottom-Right Optical Zoom Controls */}
        <div className="absolute right-5 md:right-10 bottom-6 md:bottom-8 z-30 flex flex-col gap-1 bg-[#030908]/88 backdrop-blur-md border border-teal-400/30 rounded-sm p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.6)] pointer-events-auto">
          <button
            type="button"
            onClick={() =>
              setView((prev) => ({ ...prev, zoom: Math.min(prev.zoom + 0.2, 2.8) }))
            }
            className="inline-flex items-center justify-center h-11 w-11 lg:h-9 lg:w-9 text-neutral-300 hover:text-teal-300 transition-colors cursor-pointer"
            title="Zoom In"
            aria-label="Zoom In"
          >
            <FaSearchPlus aria-hidden="true" size={15} />
          </button>
          <button
            type="button"
            onClick={() =>
              setView((prev) => ({ ...prev, zoom: Math.max(prev.zoom - 0.2, 0.45) }))
            }
            className="inline-flex items-center justify-center h-11 w-11 lg:h-9 lg:w-9 text-neutral-300 hover:text-teal-300 transition-colors cursor-pointer"
            title="Zoom Out"
            aria-label="Zoom Out"
          >
            <FaSearchMinus aria-hidden="true" size={15} />
          </button>
          <button
            type="button"
            onClick={resetViewport}
            className="inline-flex items-center justify-center h-11 w-11 lg:h-9 lg:w-9 text-neutral-300 hover:text-amber-300 transition-colors border-t border-white/10 pt-1 cursor-pointer"
            title="Reset View"
            aria-label="Reset View"
          >
            <FaSyncAlt aria-hidden="true" size={13} />
          </button>
        </div>
      </div>

      {/* --- 3D INTERACTIVE VIEWPORT ENGINE --- */}
      <div
        className="absolute inset-0 z-20 overflow-hidden cursor-crosshair active:cursor-move touch-none"
        style={{ perspective: "1200px" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div
          className="absolute top-1/2 left-1/2 w-full h-full"
          style={{
            transform: `translate(-50%, -50%) translate(${view.panX}px, ${view.panY}px) scale(${view.zoom}) rotateX(${view.rotX}deg) rotateY(${view.rotY}deg)`,
            transformStyle: "preserve-3d",
            transition: isDragging ? "none" : "transform 0.12s ease-out",
          }}
        >
          {/* 3D BILLBOARD ENERGY CORES */}
          {mindNodes.map((node, index) => {
            const isActive = activeNode.id === node.id;
            const driftClass = `animate-drift-${(index % 3) + 1}`;

            return (
              <div
                key={node.id}
                className="absolute pointer-events-none"
                style={{
                  top: `${node.y}%`,
                  left: `${node.x}%`,
                  transform: `translate(-50%, -50%) translateZ(${node.z}px)`,
                  transformStyle: "preserve-3d",
                }}
              >
                <div
                  className={`pointer-events-none ${driftClass}`}
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <button
                    type="button"
                    aria-label={`${node.title} — ${node.category}`}
                    aria-pressed={isActive}
                    className="node-layer pointer-events-auto flex items-center justify-center relative group cursor-crosshair transition-transform duration-300 hover:scale-125"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      setActiveIndex(index);
                      setIsPanelOpen(true);
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveIndex(index);
                      setIsPanelOpen(true);
                    }}
                    style={{
                      width: node.size,
                      height: node.size,
                      transform: `rotateY(${-view.rotY}deg) rotateX(${-view.rotX}deg)`,
                      transition: isDragging ? "none" : "transform 0.12s ease-out",
                    }}
                  >
                    <div
                      className={`w-full h-full rounded-full transition-all duration-500 ${
                        isActive
                          ? "bg-amber-300 shadow-[0_0_22px_#fbbf24]"
                          : "bg-teal-300/85 group-hover:bg-teal-200 shadow-[0_0_16px_#2dd4bf]"
                      }`}
                    >
                      {isActive && (
                        <div className="absolute inset-[-6px] rounded-full border border-amber-300 motion-safe:animate-ping opacity-65" />
                      )}
                    </div>

                    <span
                      className={`absolute -top-6 text-[8px] md:text-[10px] font-mono font-bold tracking-widest uppercase whitespace-nowrap transition-all duration-300 pointer-events-none ${
                        isActive
                          ? "text-amber-300"
                          : "text-teal-200/80 group-hover:text-white"
                      }`}
                    >
                      {node.title}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* --- UPGRADED OBSIDIAN-GLASS NODE DATA PANEL --- */}
      {isPanelOpen && (
        <aside
          aria-label="Selected node details"
          key={`panel-${activeNode.id}`}
          className="ui-layer absolute left-4 right-4 md:left-auto md:right-12 top-[76px] md:top-1/2 md:-translate-y-1/2 md:w-[24rem] z-30 pointer-events-none"
        >
          <div className="relative bg-[#030908]/90 backdrop-blur-md border border-white/12 border-l-2 border-l-teal-400 rounded-lg p-4 md:p-5 pointer-events-auto shadow-[0_18px_46px_rgba(0,0,0,0.72)] animate-panel-reveal">
            {/* Top Accent Hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 left-0 right-0 h-px opacity-70 pointer-events-none"
              style={{
                background:
                  "linear-gradient(90deg, #2dd4bf, #fbbf24 55%, transparent)",
              }}
            />

            {/* Header Row: Counter + Close Button */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.16em]">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-teal-400 shadow-[0_0_8px_#2dd4bf] motion-safe:animate-pulse shrink-0"
                />
                <span className="text-amber-300 font-semibold">
                  Node {(activeIndex + 1).toString().padStart(2, "0")} / {mindNodes.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsPanelOpen(false)}
                className="inline-flex items-center justify-center h-9 w-9 md:h-8 md:w-8 -mr-1.5 -my-1.5 rounded-sm text-neutral-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="Close Node Panel"
              >
                <FaTimes aria-hidden="true" size={14} />
              </button>
            </div>

            {/* Main Node Body */}
            <div className="flex gap-3.5 items-start">
              <div className="w-11 h-11 md:w-12 md:h-12 shrink-0 rounded-sm border border-teal-400/45 bg-teal-950/70 text-teal-300 flex items-center justify-center">
                <NodeIcon iconKey={activeNode.iconKey} />
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-[11px] text-amber-300/95 font-mono font-semibold tracking-[0.14em] uppercase block">
                  {activeNode.category}
                </span>
                <h2 className="text-base md:text-lg font-bold text-white tracking-tight leading-snug mt-0.5">
                  {activeNode.title}
                </h2>
              </div>
            </div>

            <p className="mt-3 text-[13px] md:text-sm text-neutral-200/95 leading-relaxed">
              {activeNode.desc}
            </p>

            {/* Footer Controls: Prev / Next Node Stepping */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-teal-300/85">
                Orbital Sync · Active
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepNode(-1)}
                  aria-label="Previous node"
                  className="inline-flex items-center justify-center gap-1 min-h-[40px] md:min-h-[32px] px-2.5 rounded-sm border border-white/15 bg-white/[0.04] text-neutral-200 hover:text-white hover:border-teal-400/55 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <FaChevronLeft aria-hidden="true" size={10} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => stepNode(1)}
                  aria-label="Next node"
                  className="inline-flex items-center justify-center gap-1 min-h-[40px] md:min-h-[32px] px-2.5 rounded-sm border border-white/15 bg-white/[0.04] text-neutral-200 hover:text-white hover:border-amber-300/60 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <span>Next</span>
                  <FaChevronRight aria-hidden="true" size={10} />
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}
    </main>
  );
}
