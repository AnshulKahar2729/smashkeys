"use client";

import { SOUND_PROFILES, SoundProfile } from "@/lib/soundProfiles";

interface SoundSelectorProps {
  selected: SoundProfile;
  onChange: (profile: SoundProfile) => void;
}

export function SoundSelector({ selected, onChange }: SoundSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {SOUND_PROFILES.map((profile) => {
        const isActive = profile.id === selected.id;
        return (
          <button
            key={profile.id}
            onClick={() => onChange(profile)}
            className={`
              flex flex-col items-center gap-1 px-4 py-3 rounded-lg border transition-all duration-150 min-w-[90px]
              ${isActive
                ? "border-accent bg-accent/10 text-accent"
                : "border-zinc-700 bg-zinc-800/50 text-zinc-400 hover:border-zinc-500 hover:text-zinc-200"
              }
            `}
          >
            <span className="text-2xl">{profile.icon}</span>
            <span className="text-xs font-medium leading-tight text-center">{profile.name}</span>
            <span className={`text-[10px] ${isActive ? "text-accent/70" : "text-zinc-500"}`}>
              {profile.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
