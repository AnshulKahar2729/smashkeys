"use client";

import { TestResult } from "@/hooks/useTypingTest";

interface ResultsCardProps {
  result: TestResult;
  onReset: () => void;
}

export function ResultsCard({ result, onReset }: ResultsCardProps) {
  const { wpm, accuracy, correctChars, incorrectChars, elapsedSeconds } = result;

  const stats = [
    { label: "wpm", value: wpm, highlight: true },
    { label: "accuracy", value: `${accuracy}%`, highlight: false },
    { label: "correct", value: correctChars, highlight: false },
    { label: "incorrect", value: incorrectChars, highlight: false },
    { label: "time", value: `${Math.round(elapsedSeconds)}s`, highlight: false },
  ];

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Big WPM */}
      <div className="text-center">
        <div className="text-8xl font-bold text-accent font-mono tabular-nums">{wpm}</div>
        <div className="text-zinc-400 text-sm uppercase tracking-widest mt-1">words per minute</div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-4 gap-6 w-full max-w-lg">
        {stats.slice(1).map(({ label, value }) => (
          <div key={label} className="flex flex-col items-center gap-1">
            <span className="text-2xl font-bold text-white font-mono">{value}</span>
            <span className="text-xs text-zinc-500 uppercase tracking-wider">{label}</span>
          </div>
        ))}
      </div>

      {/* Retry button */}
      <button
        onClick={onReset}
        className="mt-2 px-8 py-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium transition-colors flex items-center gap-2 group"
      >
        <svg
          className="w-4 h-4 group-hover:rotate-180 transition-transform duration-300"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Try Again
      </button>
    </div>
  );
}
