import React from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';
import { Terminal } from 'lucide-react';

export default function App() {
  return (
    <div className="h-screen w-full flex flex-col font-sans selection:bg-cyan-500/30">
      <div className="crt-overlay" />
      <div className="crt-scanline" />

      {/* Header */}
      <header className="w-full p-6 flex justify-between items-end border-b border-cyan-900/50 bg-black/50 backdrop-blur-xl relative z-10">
        <div className="flex items-center gap-3">
          <Terminal className="text-neon-cyan" size={32} />
          <h1 className="text-3xl font-black italic tracking-tighter uppercase text-white drop-shadow-[0_0_10px_rgba(0,243,255,0.8)]">
            Neon<span className="text-neon-magenta">Snake</span>
          </h1>
        </div>
        <div className="hidden md:flex gap-4 font-mono text-xs text-cyan-400/50">
          <span>SYS.VER // 4.0.1</span>
          <span>MEM.OK // 1024K</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-24 p-6 overflow-hidden relative z-10">
        {/* Game Area */}
        <section className="flex-shrink-0 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <SnakeGame />
        </section>

        {/* Music Player Area */}
        <section className="flex-shrink-0 w-full max-w-[350px] lg:scale-110 lg:origin-left animate-in fade-in slide-in-from-right-8 duration-1000 delay-300 fill-mode-both">
          <div className="mb-4 hidden lg:block">
            <h3 className="text-magenta-400 font-mono text-xs uppercase tracking-[0.3em] font-bold">Audio Control Core</h3>
            <div className="h-px w-full bg-gradient-to-r from-[#ff00ff] to-transparent mt-2 opacity-50" />
          </div>
          <MusicPlayer />
        </section>
      </main>

      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-cyan-500/5 rounded-full blur-[120px]" />
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] bg-magenta-500/5 rounded-full blur-[100px]" />
      </div>
    </div>
  );
}
