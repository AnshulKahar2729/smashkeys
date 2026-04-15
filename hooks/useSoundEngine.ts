"use client";

import { useRef, useEffect, useCallback } from "react";
import { SoundProfile, SOUND_PROFILES } from "@/lib/soundProfiles";

interface SpriteEntry {
  start: number;   // ms
  duration: number; // ms
}

interface LoadedPack {
  buffer: AudioBuffer;
  sprites: SpriteEntry[]; // pre-extracted home-row offsets
}

// Fallback: filtered noise burst (much better than oscillators)
function playNoiseFallback(ctx: AudioContext, gain = 0.3, decayMs = 60) {
  const duration = decayMs / 1000;
  const bufferSize = Math.ceil(ctx.sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.value = 800;

  const bp = ctx.createBiquadFilter();
  bp.type = "bandpass";
  bp.frequency.value = 2500;
  bp.Q.value = 4;

  const gainNode = ctx.createGain();
  const now = ctx.currentTime;
  gainNode.gain.setValueAtTime(gain, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

  src.connect(hp);
  hp.connect(bp);
  bp.connect(gainNode);
  gainNode.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration);
}

export function useSoundEngine() {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const packsRef = useRef<Map<string, LoadedPack>>(new Map());

  function getCtx(): AudioContext {
    if (!audioCtxRef.current) {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const master = ctx.createGain();
      master.gain.value = 1.0;
      master.connect(ctx.destination);
      masterGainRef.current = master;
    }
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }

  // Pre-load all packs on mount
  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      for (const profile of SOUND_PROFILES) {
        if (cancelled) break;
        try {
          const [oggRes, cfgRes] = await Promise.all([
            fetch(`/sounds/${profile.id}/sound.ogg`),
            fetch(`/sounds/${profile.id}/config.json`),
          ]);

          if (!oggRes.ok || !cfgRes.ok) continue;

          const [arrayBuf, cfg] = await Promise.all([
            oggRes.arrayBuffer(),
            cfgRes.json() as Promise<{ defines: Record<string, [number, number] | string> }>,
          ]);

          // Lazily create AudioContext (must happen after user gesture, but
          // we create it here just for decoding — it will be re-used on first keypress)
          const ctx = new AudioContext();
          const decoded = await ctx.decodeAudioData(arrayBuf);
          if (ctx !== audioCtxRef.current) {
            // If the user has already created a ctx via getCtx(), close this temp one
            ctx.close();
          }

          // Extract sprite offsets for home-row keys
          const sprites: SpriteEntry[] = [];
          for (const kc of profile.sampleKeyCodes) {
            const entry = cfg.defines[String(kc)];
            if (Array.isArray(entry) && typeof entry[0] === "number") {
              sprites.push({ start: entry[0], duration: entry[1] });
            }
          }

          if (!cancelled && sprites.length > 0) {
            packsRef.current.set(profile.id, { buffer: decoded, sprites });
          }
        } catch {
          // Non-fatal: fallback synthesis will be used
        }
      }
    }

    loadAll();
    return () => { cancelled = true; };
  }, []);

  const playKeystroke = useCallback((profile: SoundProfile, errorMode = false) => {
    const ctx = getCtx();
    const pack = packsRef.current.get(profile.id);

    if (!pack) {
      // Fallback while pack is still loading
      playNoiseFallback(ctx, errorMode ? 0.15 : 0.3, errorMode ? 30 : 60);
      return;
    }

    // Pick a random sprite
    const sprite = pack.sprites[Math.floor(Math.random() * pack.sprites.length)];
    const startSec = sprite.start / 1000;
    const durSec = sprite.duration / 1000;

    const src = ctx.createBufferSource();
    src.buffer = pack.buffer;

    // Slight pitch jitter for natural feel (±3%)
    src.playbackRate.value = errorMode
      ? 0.75 + Math.random() * 0.1
      : 0.97 + Math.random() * 0.06;

    const gainNode = ctx.createGain();
    gainNode.gain.value = errorMode ? 0.55 : 1.0;

    src.connect(gainNode);
    gainNode.connect(masterGainRef.current ?? ctx.destination);
    src.start(ctx.currentTime, startSec, durSec);
  }, []);

  const playError = useCallback((profile: SoundProfile) => {
    playKeystroke(profile, true);
  }, [playKeystroke]);

  return { playKeystroke, playError };
}
