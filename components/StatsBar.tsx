"use client";

import { TestMode, TestStatus } from "@/hooks/useTypingTest";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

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
  const isLow = timeLeft <= 5 && status === "running" && mode === "timed";

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      {/* Live WPM */}
      <div className="flex items-baseline gap-1 min-w-[50px]">
        <span className="text-xl sm:text-2xl font-bold text-foreground font-mono tabular-nums leading-none">
          {status === "idle" ? "—" : liveWpm}
        </span>
        <span className="text-[10px] text-muted-foreground uppercase tracking-widest">wpm</span>
      </div>

      {/* Progress bar */}
      <div className="flex-1">
        <Progress value={progress} className="h-0.5 bg-secondary [&>div]:bg-primary [&>div]:transition-all [&>div]:duration-300" />
      </div>

      {/* Timer or count */}
      <div className="flex items-baseline gap-1 min-w-[44px] justify-end">
        {mode === "timed" ? (
          <>
            <span className={cn(
              "text-xl sm:text-2xl font-bold font-mono tabular-nums leading-none transition-colors",
              isLow ? "text-destructive" : "text-foreground"
            )}>
              {timeLeft}
            </span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">s</span>
          </>
        ) : (
          <span className="text-[10px] text-muted-foreground font-mono tabular-nums">
            {currentIndex}/{totalChars}
          </span>
        )}
      </div>
    </div>
  );
}
