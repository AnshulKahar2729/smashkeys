"use client";

import { TestMode } from "@/hooks/useTypingTest";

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
  const modeLabel = (m: TestMode) => {
    if (m === "timed") return "Time";
    if (m === "words") return "Words";
    return "Quote";
  };

  return (
    <div className="flex items-center gap-2 flex-wrap justify-center">
      {/* Mode tabs */}
      <div className="flex bg-zinc-800 rounded-lg p-0.5 gap-0.5">
        {(["timed", "words", "quote"] as TestMode[]).map((m) => (
          <button
            key={m}
            disabled={disabled}
            onClick={() => onModeChange(m)}
            className={`
              px-4 py-1.5 rounded-md text-sm font-medium transition-all
              ${mode === m
                ? "bg-zinc-700 text-white"
                : "text-zinc-400 hover:text-zinc-200 disabled:opacity-40"
              }
            `}
          >
            {modeLabel(m)}
          </button>
        ))}
      </div>

      {/* Sub-options */}
      {mode === "timed" && (
        <div className="flex bg-zinc-800 rounded-lg p-0.5 gap-0.5">
          {TIME_OPTIONS.map((t) => (
            <button
              key={t}
              disabled={disabled}
              onClick={() => onTimeLimitChange(t)}
              className={`
                px-3 py-1.5 rounded-md text-sm transition-all
                ${timeLimitSeconds === t
                  ? "bg-accent text-zinc-900 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 disabled:opacity-40"
                }
              `}
            >
              {t}s
            </button>
          ))}
        </div>
      )}

      {mode === "words" && (
        <div className="flex bg-zinc-800 rounded-lg p-0.5 gap-0.5">
          {WORD_OPTIONS.map((w) => (
            <button
              key={w}
              disabled={disabled}
              onClick={() => onWordCountChange(w)}
              className={`
                px-3 py-1.5 rounded-md text-sm transition-all
                ${wordCount === w
                  ? "bg-accent text-zinc-900 font-semibold"
                  : "text-zinc-400 hover:text-zinc-200 disabled:opacity-40"
                }
              `}
            >
              {w}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
