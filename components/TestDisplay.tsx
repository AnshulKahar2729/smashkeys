"use client";

import { useRef, useEffect } from "react";
import { CharState } from "@/hooks/useTypingTest";

interface TestDisplayProps {
  chars: CharState[];
  currentIndex: number;
  quote?: { author: string } | null;
}

export function TestDisplay({ chars, currentIndex, quote }: TestDisplayProps) {
  const caretRef = useRef<HTMLSpanElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (caretRef.current && containerRef.current) {
      const caretEl = caretRef.current;
      const container = containerRef.current;
      const caretTop = caretEl.offsetTop;
      const caretHeight = caretEl.offsetHeight;
      const containerScroll = container.scrollTop;
      const containerHeight = container.offsetHeight;

      if (caretTop + caretHeight > containerScroll + containerHeight - 20) {
        container.scrollTop = caretTop - containerHeight / 2;
      }
    }
  }, [currentIndex]);

  return (
    <div
      ref={containerRef}
      className="relative h-36 overflow-hidden select-none"
      style={{ maskImage: "linear-gradient(to bottom, transparent 0%, black 10%, black 85%, transparent 100%)" }}
    >
      <div className="font-mono text-2xl leading-[3rem] tracking-wide">
        {chars.map((c, i) => {
          const isCaret = i === currentIndex;
          const colorClass =
            c.status === "correct"
              ? "text-white"
              : c.status === "incorrect"
              ? "text-red-400"
              : "text-zinc-500";

          return (
            <span key={i} className="relative inline-block">
              {isCaret && (
                <span
                  ref={caretRef}
                  className="absolute -left-0.5 top-0 h-full w-0.5 bg-accent animate-caret-blink"
                />
              )}
              <span className={`${colorClass} transition-colors duration-75`}>
                {c.char === " " ? "\u00A0" : c.char}
              </span>
            </span>
          );
        })}
        {/* Caret at end */}
        {currentIndex >= chars.length && (
          <span ref={caretRef} className="inline-block w-0.5 h-8 bg-accent animate-caret-blink align-middle" />
        )}
      </div>
      {quote && (
        <p className="mt-2 text-right text-xs text-zinc-600 font-mono">— {quote.author}</p>
      )}
    </div>
  );
}
