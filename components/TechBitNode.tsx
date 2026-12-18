"use client";

import { useEffect, useState } from "react";

interface TechBitNodeProps {
  icon?: React.ReactNode;
  label: string;
  sublabel?: string;
  active: boolean;
  delayIndex?: number;
  accent?: "teal" | "sky" | "purple";
}

const ACCENT_STYLES = {
  teal: {
    bracket: "border-teal-400/55",
    icon: "text-teal-400",
  },
  sky: {
    bracket: "border-sky-400/55",
    icon: "text-sky-400",
  },
  purple: {
    bracket: "border-purple-400/55",
    icon: "text-purple-400",
  },
};

export default function TechBitNode({
  icon,
  label,
  sublabel,
  active,
  delayIndex = 0,
  accent = "teal",
}: TechBitNodeProps) {
  const [visible, setVisible] = useState(false);
  const styles = ACCENT_STYLES[accent];

  useEffect(() => {
    if (!active) {
      setVisible(false);
      return;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }

    const timer = setTimeout(() => {
      setVisible(true);
    }, Math.min(delayIndex * 35, 240));

    return () => clearTimeout(timer);
  }, [active, delayIndex]);

  return (
    <div
      className={`relative px-2.5 py-2 sm:px-3 sm:py-2.5 border rounded-sm transition-all duration-300 ${
        visible
          ? "border-white/12 bg-neutral-950/75 opacity-100 translate-y-0"
          : "border-neutral-900/40 bg-transparent opacity-0 translate-y-1"
      }`}
    >
      {/* Corner micro-brackets */}
      <div
        aria-hidden="true"
        className={`absolute top-0 right-0 w-1.5 h-1.5 sm:w-2 sm:h-2 border-t border-r ${styles.bracket}`}
      />
      <div
        aria-hidden="true"
        className={`absolute bottom-0 left-0 w-1.5 h-1.5 sm:w-2 sm:h-2 border-b border-l ${styles.bracket}`}
      />

      <div className="flex items-start gap-2.5">
        {icon && (
          <div
            aria-hidden="true"
            className={`shrink-0 mt-0.5 ${styles.icon} transition-colors duration-300`}
          >
            {icon}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="text-xs sm:text-[13px] font-semibold text-neutral-100 leading-snug">
            {label}
          </div>
          {sublabel && (
            <div className="text-[11px] font-mono text-neutral-300/90 mt-0.5 leading-snug">
              {sublabel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
