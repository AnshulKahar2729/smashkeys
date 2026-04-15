import { TypingTest } from "@/components/TypingTest";

export default function Home() {
  return (
    <main className="flex flex-col min-h-screen bg-background px-6">
      {/* Header */}
      <header className="flex items-center justify-between py-6 max-w-3xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <span className="text-accent text-xl">⌨</span>
          <span className="font-mono font-bold text-white tracking-tight text-lg">smashkeys</span>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1 flex-col items-center justify-center py-8">
        <TypingTest />
      </div>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-zinc-600 font-mono">
        tab to restart &nbsp;·&nbsp; click to focus
      </footer>
    </main>
  );
}
