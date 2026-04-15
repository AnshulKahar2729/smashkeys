export interface SoundProfile {
  id: string;
  name: string;
  description: string;
  icon: string;
  // Keystroke sound params
  frequency: number;
  secondaryFrequency?: number;
  duration: number;
  attack: number;
  decay: number;
  oscillatorType: OscillatorType;
  filterFrequency: number;
  filterQ: number;
  gain: number;
  // Optional spring/noise layer
  noiseGain?: number;
  noiseDuration?: number;
}

export const SOUND_PROFILES: SoundProfile[] = [
  {
    id: "mx-blue",
    name: "Cherry MX Blue",
    description: "Clicky",
    icon: "🔵",
    frequency: 1800,
    secondaryFrequency: 900,
    duration: 0.08,
    attack: 0.001,
    decay: 0.07,
    oscillatorType: "square",
    filterFrequency: 4000,
    filterQ: 2,
    gain: 0.35,
    noiseGain: 0.15,
    noiseDuration: 0.04,
  },
  {
    id: "mx-brown",
    name: "Cherry MX Brown",
    description: "Tactile",
    icon: "🟤",
    frequency: 900,
    secondaryFrequency: 500,
    duration: 0.07,
    attack: 0.002,
    decay: 0.06,
    oscillatorType: "triangle",
    filterFrequency: 2000,
    filterQ: 1.5,
    gain: 0.25,
    noiseGain: 0.08,
    noiseDuration: 0.035,
  },
  {
    id: "topre",
    name: "Topre",
    description: "Thocky",
    icon: "⚫",
    frequency: 280,
    secondaryFrequency: 140,
    duration: 0.14,
    attack: 0.003,
    decay: 0.13,
    oscillatorType: "sine",
    filterFrequency: 800,
    filterQ: 3,
    gain: 0.45,
    noiseGain: 0.05,
    noiseDuration: 0.06,
  },
  {
    id: "typewriter",
    name: "Typewriter",
    description: "Vintage",
    icon: "⌨️",
    frequency: 1200,
    secondaryFrequency: 2400,
    duration: 0.12,
    attack: 0.001,
    decay: 0.11,
    oscillatorType: "sawtooth",
    filterFrequency: 3500,
    filterQ: 1,
    gain: 0.4,
    noiseGain: 0.3,
    noiseDuration: 0.08,
  },
  {
    id: "mx-red",
    name: "Cherry MX Red",
    description: "Silent",
    icon: "🔴",
    frequency: 600,
    duration: 0.04,
    attack: 0.002,
    decay: 0.035,
    oscillatorType: "sine",
    filterFrequency: 1200,
    filterQ: 0.8,
    gain: 0.1,
    noiseGain: 0.03,
    noiseDuration: 0.02,
  },
  {
    id: "buckling-spring",
    name: "Buckling Spring",
    description: "IBM Classic",
    icon: "🟡",
    frequency: 2200,
    secondaryFrequency: 1100,
    duration: 0.15,
    attack: 0.001,
    decay: 0.14,
    oscillatorType: "square",
    filterFrequency: 5000,
    filterQ: 4,
    gain: 0.5,
    noiseGain: 0.25,
    noiseDuration: 0.1,
  },
];
