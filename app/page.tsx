import { TypingTest } from "@/components/TypingTest";
import { Separator } from "@/components/ui/separator";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-4">
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-bold text-foreground tracking-tight text-base sm:text-lg">
            smash<span className="text-primary">keys</span>
          </span>
        </div>
        <Separator className="mt-4 bg-border" />
      </header>

      {/* Main */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        <TypingTest />
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground/50 font-mono">
        <kbd className="px-1 py-0.5 bg-secondary border border-border rounded text-[10px]">tab</kbd>
        {" "}to restart
      </footer>
    </main>
  );
}
