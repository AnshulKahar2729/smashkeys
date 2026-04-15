export interface SoundProfile {
  id: string;
  name: string;
  description: string;
  icon: string;
  // keyCodes to sample randomly from (home row — all defined in every Mechvibes pack)
  // a=65, s=83, d=68, f=70, g=71, h=72, j=74, k=75, l=76
  sampleKeyCodes: number[];
}

export const SOUND_PROFILES: SoundProfile[] = [
  {
    id: "mx-blue",
    name: "Cherry MX Blue",
    description: "Clicky",
    icon: "🔵",
    sampleKeyCodes: [65, 83, 68, 70, 71, 72, 74, 75, 76],
  },
  {
    id: "mx-brown",
    name: "Cherry MX Brown",
    description: "Tactile",
    icon: "🟤",
    sampleKeyCodes: [65, 83, 68, 70, 71, 72, 74, 75, 76],
  },
  {
    id: "topre",
    name: "Topre",
    description: "Thocky",
    icon: "⚫",
    sampleKeyCodes: [65, 83, 68, 70, 71, 72, 74, 75, 76],
  },
  {
    id: "typewriter",
    name: "Typewriter",
    description: "Vintage",
    icon: "⌨️",
    sampleKeyCodes: [65, 83, 68, 70, 71, 72, 74, 75, 76],
  },
  {
    id: "mx-red",
    name: "Cherry MX Red",
    description: "Silent",
    icon: "🔴",
    sampleKeyCodes: [65, 83, 68, 70, 71, 72, 74, 75, 76],
  },
  {
    id: "buckling-spring",
    name: "Buckling Spring",
    description: "IBM Classic",
    icon: "🟡",
    sampleKeyCodes: [65, 83, 68, 70, 71, 72, 74, 75, 76],
  },
];
