"use client";

import { TestMode, TestStatus } from "@/hooks/useTypingTest";

interface StatsBarProps {
  mode: TestMode;
  status: TestStatus;
  liveWpm: number;
  timeLeft: number;
  currentIndex: number;
  totalChars: number;
}

export function StatsBar({ mode, status, liveWpm, timeLeft, currentIndex, totalChars }: StatsBarProps) {
  const progress = totalChars > 0 ? Math.min((currentIndex / totalChars) * 100, 100) : 0;

  return (
    <div className="flex items-center gap-6">
      {/* WPM */}
      <div className="flex flex-col items-center min-w-[60px]">
        <span className="text-3xl font-bold text-white font-mono tabular-nums">
          {status === "idle" ? "—" : liveWpm}
        </span>
        <span className="text-xs text-zinc-500 uppercase tracking-widest">wpm</span>
      </div>

      {/* Progress bar */}
      <div className="flex-1">
        <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-accent rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Timer or word progress */}
      <div className="flex flex-col items-center min-w-[60px]">
        {mode === "timed" ? (
          <>
            <span className={`text-3xl font-bold font-mono tabular-nums ${timeLeft <= 5 && status === "running" ? "text-red-400" : "text-white"}`}>
              {timeLeft}
            </span>
            <span className="text-xs text-zinc-500 uppercase tracking-widest">sec</span>
          </>
        ) : (
          <>
            <span className="text-3xl font-bold text-white font-mono tabular-nums">
              {currentIndex}
            </span>
            <span className="text-xs text-zinc-500 uppercase tracking-widest">/ {totalChars}</span>
          </>
        )}
      </div>
    </div>
  );
}
