"use client";

import { useEffect, useState } from "react";

interface BitTextProps {
  text: string;
  active: boolean;
  delay?: number;
  className?: string;
  isHeading?: boolean;
}

const BIT_CHARS = "0101100101_#./%[]<>";
const PLAYED_TEXTS = new Set<string>();

export default function BitText({
  text,
  active,
  delay = 0,
  className = "",
  isHeading = false,
}: BitTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const [isFormed, setIsFormed] = useState(() => PLAYED_TEXTS.has(text));

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || PLAYED_TEXTS.has(text)) {
      setDisplayText(text);
      setIsFormed(true);
      return;
    }

    if (!active) {
      setIsFormed(false);
      setDisplayText(text);
      return;
    }

    let timer: ReturnType<typeof setTimeout>;
    let interval: ReturnType<typeof setInterval>;
    let iteration = 0;
    const step = Math.max(4, Math.ceil(text.length / 14));
    const effectiveDelay = Math.min(delay, 30);

    timer = setTimeout(() => {
      interval = setInterval(() => {
        setDisplayText(
          text
            .split("")
            .map((char, index) => {
              if (char === " ") return " ";
              if (index < iteration) {
                return text[index];
              }
              return BIT_CHARS[Math.floor(Math.random() * BIT_CHARS.length)];
            })
            .join("")
        );

        if (iteration >= text.length) {
          clearInterval(interval);
          PLAYED_TEXTS.add(text);
          setDisplayText(text);
          setIsFormed(true);
        }

        iteration += step;
      }, 16);
    }, effectiveDelay);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [active, text, delay, isHeading]);

  return (
    <span className="relative">
      <span className="sr-only">{text}</span>
      <span
        aria-hidden="true"
        className={`transition-colors duration-300 ${
          isFormed
            ? className
            : `text-teal-300/90 ${isHeading ? "opacity-90" : ""}`
        }`}
      >
        {displayText}
      </span>
    </span>
  );
}
