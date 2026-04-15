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
      // timed — generate a large pool of words
      setQuote(null);
      const words = getRandomWords(200);
      setChars(buildChars(words.join(" ")));
    }
  }, [mode, timeLimitSeconds, wordCount, buildChars]);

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
