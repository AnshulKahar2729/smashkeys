"use client";

import { useRef, useEffect, useState } from "react";
import { CharState } from "@/hooks/useTypingTest";

interface TestDisplayProps {
  chars: CharState[];
  currentIndex: number;
  quote?: { author: string } | null;
}

export function TestDisplay({ chars, currentIndex, quote }: TestDisplayProps) {
  const caretRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const lineHeightRef = useRef(48);
  // Which visual line is at the top of the viewport (0-indexed, in absolute line numbers)
  const visibleTopLineRef = useRef(0);
  const [translateY, setTranslateY] = useState(0);
  const [shouldAnimate, setShouldAnimate] = useState(false);

  // Measure the real rendered line height from the DOM
  useEffect(() => {
    if (!textRef.current) return;
    const lh = parseFloat(window.getComputedStyle(textRef.current).lineHeight);
    if (!isNaN(lh) && lh > 0) lineHeightRef.current = lh;
  }, [chars.length]);

  useEffect(() => {
    if (currentIndex === 0) {
      // Reset: snap back to top instantly
      visibleTopLineRef.current = 0;
      setShouldAnimate(false);
      setTranslateY(0);
      return;
    }

    if (!caretRef.current) return;
    const lh = lineHeightRef.current;
    if (lh <= 0) return;

    // The caret is `position:absolute` inside a `position:relative` char span.
    // caretRef.offsetTop is relative to that char span (~3px), NOT the text container.
    // We need the char span's offsetTop, which is relative to the outer container.
    const charSpan = caretRef.current.parentElement;
    if (!charSpan) return;
    const caretTop = charSpan.offsetTop;
    const caretLine = Math.round(caretTop / lh); // absolute line index of caret

    // Slide up only when caret would land on the 3rd visible row (index 2 relative to top).
    // After sliding, caret lands on the 2nd visible row with one completed row above it.
    if (caretLine >= visibleTopLineRef.current + 2) {
      visibleTopLineRef.current = caretLine - 1;
      setShouldAnimate(true);
      setTranslateY(visibleTopLineRef.current * lh);
    }
  }, [currentIndex]);

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{ height: "9rem" }}
    >
      <div
        ref={textRef}
        className="font-mono text-lg sm:text-xl leading-[3rem] tracking-wide"
        style={{
          transform: `translateY(-${translateY}px)`,
          transition: shouldAnimate ? "transform 0.18s ease" : "none",
          willChange: "transform",
        }}
      >
        {chars.map((c, i) => {
          const isCaret = i === currentIndex;
          const colorClass =
            c.status === "correct"
              ? "text-foreground"
              : c.status === "incorrect"
              ? "text-destructive"
              : "text-muted-foreground/40";

          return (
            <span key={i} className="relative inline-block">
              {isCaret && (
                <span
                  ref={caretRef}
                  className="absolute -left-0.5 top-[0.2rem] bottom-[0.2rem] w-0.5 bg-primary animate-caret-blink rounded-full"
                />
              )}
              <span className={`${colorClass} transition-colors duration-75`}>
                {c.char === " " ? "\u00A0" : c.char}
              </span>
            </span>
          );
        })}
        {currentIndex >= chars.length && (
          <span
            ref={caretRef}
            className="inline-block w-0.5 h-7 bg-primary animate-caret-blink align-middle rounded-full"
          />
        )}
      </div>

      {quote && (
        <p className="absolute bottom-1 right-0 z-20 text-[10px] text-muted-foreground/40 font-mono">
          — {quote.author}
        </p>
      )}
    </div>
  );
}
