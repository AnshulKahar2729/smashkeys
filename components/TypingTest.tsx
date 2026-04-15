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
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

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

  useEffect(() => {
    containerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (status === "idle") {
      containerRef.current?.focus();
    }
  }, [status]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (status === "finished") return;

      if (e.key === "Tab") {
        e.preventDefault();
        resetTest();
        return;
      }

      if (e.key === "Backspace") {
        handleBackspace();
        return;
      }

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
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6 sm:gap-8">
      {/* Sound selector */}
      <section className="flex flex-col gap-2.5">
        <p className="text-[10px] text-muted-foreground/60 uppercase tracking-widest font-mono">
          Sound Theme
        </p>
        <SoundSelector selected={soundProfile} onChange={setSoundProfile} />
      </section>

      <Separator className="bg-border" />

      {/* Mode selector */}
      <div className="flex justify-start">
        <ModeSelector
          mode={mode}
          timeLimitSeconds={timeLimitSeconds}
          wordCount={wordCount}
          onModeChange={setMode}
          onTimeLimitChange={setTimeLimitSeconds}
          onWordCountChange={setWordCount}
          disabled={status === "running"}
        />
      </div>

      {/* Test area */}
      {status !== "finished" ? (
        <div
          ref={containerRef}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="outline-none"
          aria-label="Typing test area. Start typing to begin."
        >
          <StatsBar
            mode={mode}
            status={status}
            liveWpm={liveWpm}
            timeLeft={timeLeft}
            currentIndex={currentIndex}
            totalChars={chars.length}
          />

          <div
            className={cn(
              "mt-4 sm:mt-5 px-4 sm:px-6 py-4 sm:py-5 rounded-xl border cursor-text transition-colors duration-200",
              "focus-within:border-primary/20",
              status === "idle" ? "border-border" : "border-border"
            )}
            onClick={() => containerRef.current?.focus()}
          >
            <TestDisplay chars={chars} currentIndex={currentIndex} quote={quote} />
          </div>

          {status === "idle" && (
            <p className="text-xs text-muted-foreground/50 mt-3 font-mono">
              start typing &nbsp;·&nbsp;{" "}
              <kbd className="px-1.5 py-0.5 bg-secondary border border-border rounded text-muted-foreground text-[10px]">
                tab
              </kbd>{" "}
              to reset
            </p>
          )}
        </div>
      ) : (
        result && <ResultsCard result={result} onReset={resetTest} />
      )}
    </div>
  );
}
