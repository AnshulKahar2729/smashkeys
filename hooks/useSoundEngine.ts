"use client";

import { useRef, useCallback } from "react";
import { SoundProfile } from "@/lib/soundProfiles";

export function useSoundEngine() {
  const audioCtxRef = useRef<AudioContext | null>(null);

  function getCtx(): AudioContext {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }

  function playNoise(ctx: AudioContext, gainVal: number, duration: number, when: number) {
    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(gainVal, when);
    gainNode.gain.exponentialRampToValueAtTime(0.001, when + duration);

    source.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start(when);
    source.stop(when + duration);
  }

  const playKeystroke = useCallback((profile: SoundProfile) => {
    const ctx = getCtx();
    const now = ctx.currentTime;

    // Primary oscillator
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = profile.oscillatorType;
    osc.frequency.setValueAtTime(profile.frequency, now);
    osc.frequency.exponentialRampToValueAtTime(
      profile.frequency * 0.3,
      now + profile.duration
    );

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(profile.filterFrequency, now);
    filter.Q.setValueAtTime(profile.filterQ, now);

    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(profile.gain, now + profile.attack);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + profile.duration);

    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + profile.duration);

    // Secondary oscillator (click layer)
    if (profile.secondaryFrequency) {
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(profile.secondaryFrequency, now);
      gain2.gain.setValueAtTime(profile.gain * 0.4, now);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + profile.duration * 0.4);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + profile.duration * 0.4);
    }

    // Noise layer
    if (profile.noiseGain && profile.noiseDuration) {
      playNoise(ctx, profile.noiseGain, profile.noiseDuration, now);
    }
  }, []);

  const playError = useCallback((profile: SoundProfile) => {
    const ctx = getCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(profile.frequency * 0.3, now);
    gainNode.gain.setValueAtTime(profile.gain * 0.5, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }, []);

  return { playKeystroke, playError };
}
