"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { SoundSelector } from "./SoundSelector";
import { ModeSelector } from "./ModeSelector";
import { TestDisplay } from "./TestDisplay";
import { StatsBar } from "./StatsBar";
import { ResultsCard } from "./ResultsCard";
import { useTypingTest, TestMode } from "@/hooks/useTypingTest";
import { useSoundEngine } from "@/hooks/useSoundEngine";
import { SOUND_PROFILES, SoundProfile } from "@/lib/soundProfiles";

export function TypingTest() {
  const [soundProfile, setSoundProfile] = useState<SoundProfile>(SOUND_PROFILES[0]);
  const [mode, setMode] = useState<TestMode>("timed");
  const [timeLimitSeconds, setTimeLimitSeconds] = useState(30);
  const [wordCount, setWordCount] = useState(25);

  const { playKeystroke, playError } = useSoundEngine();

  const {
    chars,
    currentIndex,
    status,
    timeLeft,
    liveWpm,
    result,
    quote,
    onKeyPress,
    handleBackspace,
    resetTest,
  } = useTypingTest({ mode, timeLimitSeconds, wordCount });

  const containerRef = useRef<HTMLDivElement>(null);

  // Focus container on mount
  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  // Re-focus after reset
  useEffect(() => {
    if (status === "idle") {
      containerRef.current?.focus();
    }
  }, [status]);

  const handleModeChange = useCallback((newMode: TestMode) => {
    setMode(newMode);
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (status === "finished") return;

      // Allow tab to reset
      if (e.key === "Tab") {
        e.preventDefault();
        resetTest();
        return;
      }

      if (e.key === "Backspace") {
        handleBackspace();
        return;
      }

      // Only accept single printable characters
      if (e.key.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;

      const outcome = onKeyPress(e.key);
      if (outcome === "correct") {
        playKeystroke(soundProfile);
      } else if (outcome === "incorrect") {
        playError(soundProfile);
      }
    },
    [status, onKeyPress, handleBackspace, playKeystroke, playError, soundProfile, resetTest]
  );

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-8">
      {/* Sound selector */}
      <section>
        <p className="text-xs text-zinc-500 uppercase tracking-widest text-center mb-3">Sound Theme</p>
        <SoundSelector selected={soundProfile} onChange={setSoundProfile} />
      </section>

      {/* Mode selector */}
      <ModeSelector
        mode={mode}
        timeLimitSeconds={timeLimitSeconds}
        wordCount={wordCount}
        onModeChange={handleModeChange}
        onTimeLimitChange={setTimeLimitSeconds}
        onWordCountChange={setWordCount}
        disabled={status === "running"}
      />

      {/* Test area */}
      {status !== "finished" ? (
        <div
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="outline-none group"
          aria-label="Typing test area. Start typing to begin."
        >
          {/* Stats */}
          <StatsBar
            mode={mode}
            status={status}
            liveWpm={liveWpm}
            timeLeft={timeLeft}
            currentIndex={currentIndex}
            totalChars={chars.length}
          />

          {/* Text display */}
          <div
            className={`
              mt-6 px-4 py-4 rounded-xl border transition-colors duration-200 cursor-text
              ${status === "idle"
                ? "border-zinc-700 group-focus:border-zinc-500"
                : "border-zinc-700"
              }
            `}
            onClick={() => containerRef.current?.focus()}
          >
            <TestDisplay chars={chars} currentIndex={currentIndex} quote={quote} />
          </div>

          {/* Hint */}
          {status === "idle" && (
            <p className="text-center text-xs text-zinc-600 mt-3">
              Click above and start typing &nbsp;·&nbsp; <kbd className="px-1 py-0.5 bg-zinc-800 rounded text-zinc-400">Tab</kbd> to reset
            </p>
          )}
        </div>
      ) : (
        result && <ResultsCard result={result} onReset={resetTest} />
      )}
    </div>
  );
}
