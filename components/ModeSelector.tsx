"use client";

import { Fragment } from "react";
import { TestMode } from "@/hooks/useTypingTest";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

interface ModeSelectorProps {
  mode: TestMode;
  timeLimitSeconds: number;
  wordCount: number;
  onModeChange: (mode: TestMode) => void;
  onTimeLimitChange: (seconds: number) => void;
  onWordCountChange: (count: number) => void;
  disabled?: boolean;
}

const TIME_OPTIONS = [15, 30, 60];
const WORD_OPTIONS = [10, 25, 50, 100];

export function ModeSelector({
  mode,
  timeLimitSeconds,
  wordCount,
  onModeChange,
  onTimeLimitChange,
  onWordCountChange,
  disabled,
}: ModeSelectorProps) {
  return (
    <div className="flex items-center gap-1 flex-wrap bg-secondary rounded-lg p-1 overflow-x-auto scrollbar-none">
      {/* Mode tabs */}
      {(["timed", "words", "quote"] as TestMode[]).map((m, i) => (
        <Fragment key={m}>
          {i > 0 && <Separator orientation="vertical" className="h-5 bg-border" />}
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled}
            onClick={() => onModeChange(m)}
            className={cn(
              "font-mono text-xs px-3 h-7 rounded-md transition-all",
              mode === m
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-transparent"
            )}
          >
            {m === "timed" ? "time" : m === "words" ? "words" : "quote"}
          </Button>
        </Fragment>
      ))}

      {/* Sub-options */}
      {mode === "timed" && (
        <>
          <Separator orientation="vertical" className="h-5 bg-border mx-1" />
          {TIME_OPTIONS.map((t) => (
            <Button
              key={t}
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => onTimeLimitChange(t)}
              className={cn(
                "font-mono text-xs px-3 h-7 rounded-md transition-all",
                timeLimitSeconds === t
                  ? "text-primary font-semibold hover:text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-transparent"
              )}
            >
              {t}
            </Button>
          ))}
        </>
      )}

      {mode === "words" && (
        <>
          <Separator orientation="vertical" className="h-5 bg-border mx-1" />
          {WORD_OPTIONS.map((w) => (
            <Button
              key={w}
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={() => onWordCountChange(w)}
              className={cn(
                "font-mono text-xs px-3 h-7 rounded-md transition-all",
                wordCount === w
                  ? "text-primary font-semibold hover:text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-transparent"
              )}
            >
              {w}
            </Button>
          ))}
        </>
      )}
    </div>
  );
}
