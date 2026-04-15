"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { getRandomWords } from "@/lib/words";
import { getRandomQuote, Quote } from "@/lib/quotes";

export type TestMode = "timed" | "words" | "quote";
export type TestStatus = "idle" | "running" | "finished";

export interface CharState {
  char: string;
  status: "untyped" | "correct" | "incorrect";
}

export interface TestResult {
  wpm: number;
  accuracy: number;
  correctChars: number;
  incorrectChars: number;
  elapsedSeconds: number;
}

interface UseTypingTestOptions {
  mode: TestMode;
  timeLimitSeconds?: number; // for timed mode
  wordCount?: number;        // for words mode
}

export function useTypingTest({ mode, timeLimitSeconds = 60, wordCount = 25 }: UseTypingTestOptions) {
  const [chars, setChars] = useState<CharState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<TestStatus>("idle");
  const [timeLeft, setTimeLeft] = useState(timeLimitSeconds);
  const [result, setResult] = useState<TestResult | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);

  const startTimeRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const correctCharsRef = useRef(0);
  const incorrectCharsRef = useRef(0);

  const buildChars = useCallback((text: string): CharState[] =>
    text.split("").map((char) => ({ char, status: "untyped" as const })), []);

  const initTest = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    correctCharsRef.current = 0;
    incorrectCharsRef.current = 0;
    startTimeRef.current = null;
    setStatus("idle");
    setResult(null);
    setCurrentIndex(0);
    setTimeLeft(timeLimitSeconds);

    if (mode === "quote") {
      const q = getRandomQuote();
      setQuote(q);
      setChars(buildChars(q.text));
    } else if (mode === "words") {
      setQuote(null);
      const words = getRandomWords(wordCount);
      setChars(buildChars(words.join(" ")));
    } else {
      // timed — start with 150 words; more are appended as the user types
      setQuote(null);
      const words = getRandomWords(150);
      setChars(buildChars(words.join(" ")));
    }
  }, [mode, timeLimitSeconds, wordCount, buildChars]);

  // Append more words when within 80 chars of the end (timed mode only)
  useEffect(() => {
    if (mode !== "timed" || status !== "running") return;
    if (chars.length - currentIndex < 80) {
      const extra = getRandomWords(80);
      setChars((prev) => [
        ...prev,
        ...buildChars(" " + extra.join(" ")),
      ]);
    }
  }, [currentIndex, chars.length, mode, status, buildChars]);

  useEffect(() => {
    initTest();
  }, [initTest]);

  function finishTest(elapsedSeconds: number) {
    if (timerRef.current) clearInterval(timerRef.current);
    setStatus("finished");
    const correct = correctCharsRef.current;
    const incorrect = incorrectCharsRef.current;
    const total = correct + incorrect;
    const wpm = elapsedSeconds > 0 ? Math.round((correct / 5) / (elapsedSeconds / 60)) : 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
    setResult({ wpm, accuracy, correctChars: correct, incorrectChars: incorrect, elapsedSeconds });
  }

  const onKeyPress = useCallback((key: string): "correct" | "incorrect" | "ignored" => {
    if (status === "finished") return "ignored";

    // Start timer on first keypress
    if (status === "idle") {
      startTimeRef.current = Date.now();
      setStatus("running");

      if (mode === "timed") {
        timerRef.current = setInterval(() => {
          setTimeLeft((prev) => {
            if (prev <= 1) {
              const elapsed = (Date.now() - (startTimeRef.current ?? Date.now())) / 1000;
              finishTest(elapsed);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    }

    if (currentIndex >= chars.length) return "ignored";

    const expected = chars[currentIndex].char;

    // Space: always jump to the start of the next word.
    // Any untyped chars in the current word are counted as incorrect.
    if (key === " ") {
      // Find the next space at or after currentIndex, then land one past it.
      let i = currentIndex;
      // If already on a space, just advance past it (normal correct behaviour).
      if (expected === " ") {
        correctCharsRef.current++;
        setChars((prev) => {
          const next = [...prev];
          next[i] = { ...next[i], status: "correct" };
          return next;
        });
        const nextIndex = i + 1;
        setCurrentIndex(nextIndex);
        if ((mode === "words" || mode === "quote") && nextIndex >= chars.length) {
          const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
          finishTest(elapsed);
        }
        return "correct";
      }
      // Mid-word: mark remaining chars up to (and including) the next space as incorrect,
      // then land on the first char of the next word.
      let nextWordStart = i;
      while (nextWordStart < chars.length && chars[nextWordStart].char !== " ") {
        nextWordStart++;
      }
      // nextWordStart now points at the space (or end of chars)
      const skipped = nextWordStart - i;
      if (skipped > 0) incorrectCharsRef.current += skipped;
      setChars((prev) => {
        const next = [...prev];
        for (let j = i; j < nextWordStart; j++) {
          next[j] = { ...next[j], status: "incorrect" };
        }
        return next;
      });
      // Skip past the space too
      const landIndex = nextWordStart + 1;
      setCurrentIndex(Math.min(landIndex, chars.length));
      if ((mode === "words" || mode === "quote") && landIndex >= chars.length) {
        const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
        finishTest(elapsed);
      }
      return "incorrect";
    }

    const isCorrect = key === expected;

    if (isCorrect) {
      correctCharsRef.current++;
    } else {
      incorrectCharsRef.current++;
    }

    setChars((prev) => {
      const next = [...prev];
      next[currentIndex] = { ...next[currentIndex], status: isCorrect ? "correct" : "incorrect" };
      return next;
    });

    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);

    // Check finish conditions
    if (mode === "words" || mode === "quote") {
      if (nextIndex >= chars.length) {
        const elapsed = startTimeRef.current ? (Date.now() - startTimeRef.current) / 1000 : 0;
        finishTest(elapsed);
      }
    }

    return isCorrect ? "correct" : "incorrect";
  }, [status, currentIndex, chars, mode]);

  const handleBackspace = useCallback(() => {
    if (currentIndex === 0) return;
    const prevIndex = currentIndex - 1;
    const wasCorrect = chars[prevIndex].status === "correct";
    if (wasCorrect) {
      correctCharsRef.current = Math.max(0, correctCharsRef.current - 1);
    } else {
      incorrectCharsRef.current = Math.max(0, incorrectCharsRef.current - 1);
    }
    setChars((prev) => {
      const next = [...prev];
      next[prevIndex] = { ...next[prevIndex], status: "untyped" };
      return next;
    });
    setCurrentIndex(prevIndex);
  }, [currentIndex, chars]);

  // Live WPM
  const [liveWpm, setLiveWpm] = useState(0);
  useEffect(() => {
    if (status !== "running") return;
    const interval = setInterval(() => {
      if (!startTimeRef.current) return;
      const elapsed = (Date.now() - startTimeRef.current) / 1000;
      const wpm = elapsed > 0 ? Math.round((correctCharsRef.current / 5) / (elapsed / 60)) : 0;
      setLiveWpm(wpm);
    }, 500);
    return () => clearInterval(interval);
  }, [status]);

  return {
    chars,
    currentIndex,
    status,
    timeLeft,
    liveWpm,
    result,
    quote,
    onKeyPress,
    handleBackspace,
    resetTest: initTest,
  };
}
