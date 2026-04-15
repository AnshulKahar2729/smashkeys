"use client";

import { TestResult } from "@/hooks/useTypingTest";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { RotateCcw } from "lucide-react";

interface ResultsCardProps {
  result: TestResult;
  onReset: () => void;
}

export function ResultsCard({ result, onReset }: ResultsCardProps) {
  const { wpm, accuracy, correctChars, incorrectChars, elapsedSeconds } = result;

  const stats = [
    { label: "accuracy", value: `${accuracy}%` },
    { label: "correct", value: correctChars },
    { label: "incorrect", value: incorrectChars },
    { label: "time", value: `${Math.round(elapsedSeconds)}s` },
  ];

  return (
    <div className="flex flex-col items-center gap-5 sm:gap-6 w-full">
      {/* Big WPM */}
      <div className="text-center">
        <div className="text-7xl sm:text-8xl font-bold text-primary font-mono tabular-nums leading-none">{wpm}</div>
        <div className="text-muted-foreground text-[10px] uppercase tracking-widest mt-2">words per minute</div>
      </div>

      {/* Stats card */}
      <Card className="w-full border-border bg-card">
        <CardContent className="py-4 sm:py-5 px-4">
          <div className="grid grid-cols-4 divide-x divide-border">
            {stats.map(({ label, value }) => (
              <div key={label} className="flex flex-col items-center gap-1 px-2 sm:px-3">
                <span className="text-lg sm:text-xl font-bold text-foreground font-mono tabular-nums">{value}</span>
                <span className="text-[9px] sm:text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Separator className="bg-border w-16" />

      <Button onClick={onReset} variant="secondary" className="gap-2 font-mono text-sm">
        <RotateCcw className="w-3.5 h-3.5" />
        Try Again
      </Button>

      <p className="text-[10px] text-muted-foreground/50 font-mono">
        or press <kbd className="px-1.5 py-0.5 bg-secondary border border-border rounded">tab</kbd>
      </p>
    </div>
  );
}
