"use client";

import { SOUND_PROFILES, SoundProfile } from "@/lib/soundProfiles";
import { cn } from "@/lib/utils";

interface SoundSelectorProps {
  selected: SoundProfile;
  onChange: (profile: SoundProfile) => void;
}

export function SoundSelector({ selected, onChange }: SoundSelectorProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none snap-x">
      {SOUND_PROFILES.map((profile) => {
        const isActive = profile.id === selected.id;
        return (
          <button
            key={profile.id}
            onClick={() => onChange(profile)}
            className={cn(
              "flex flex-col items-start gap-0.5 px-3.5 py-2.5 rounded-lg border shrink-0 snap-start transition-all duration-150 text-left",
              isActive
                ? "border-primary/60 bg-primary/10 text-primary"
                : "border-border bg-card text-muted-foreground hover:border-border/80 hover:text-foreground hover:bg-secondary"
            )}
          >
            <span className={cn(
              "text-sm font-semibold font-mono leading-tight whitespace-nowrap",
              isActive ? "text-primary" : "text-foreground"
            )}>
              {profile.name}
            </span>
            <span className={cn(
              "text-[10px] uppercase tracking-widest leading-none",
              isActive ? "text-primary/70" : "text-muted-foreground"
            )}>
              {profile.description}
            </span>
          </button>
        );
      })}
    </div>
  );
}
