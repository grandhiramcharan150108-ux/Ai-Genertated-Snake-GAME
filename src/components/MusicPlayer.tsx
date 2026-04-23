import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Disc3 } from 'lucide-react';

const TRACKS = [
  {
    id: 1,
    title: 'Neon Odyssey',
    artist: 'AI.Synth (Dummy 1)',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    id: 2,
    title: 'Cybernetic Pulse',
    artist: 'AI.Synth (Dummy 2)',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    id: 3,
    title: 'Digital Dreamscape',
    artist: 'AI.Synth (Dummy 3)',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
];

export default function MusicPlayer() {
  const [currentTrackIdx, setCurrentTrackIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = TRACKS[currentTrackIdx];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((err) => {
          console.error("Audio playback error:", err);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIdx]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const skipNext = () => {
    setCurrentTrackIdx((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const skipPrev = () => {
    setCurrentTrackIdx((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleEnded = () => {
    skipNext();
  };

  return (
    <div className="w-full max-w-[350px] neon-border-cyan bg-zinc-950 p-6 rounded-lg flex flex-col gap-6 relative overflow-hidden backdrop-blur-md bg-opacity-80">
      <audio
        ref={audioRef}
        src={track.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
      
      {/* Background decoration */}
      <div className="absolute -top-10 -right-10 text-cyan-500/10">
        <Disc3 size={150} className={isPlaying ? 'animate-spin-slow' : ''} style={{ animationDuration: '4s' }} />
      </div>

      <div className="flex justify-between items-center z-10">
        <div>
          <h2 className="text-neon-cyan font-bold tracking-wider uppercase text-lg mb-1 leading-tight line-clamp-1">{track.title}</h2>
          <p className="text-cyan-400/60 text-sm tracking-widest uppercase font-mono">{track.artist}</p>
        </div>
        
        {/* Visualizer (Only animates when playing) */}
        <div className="flex items-end h-8 gap-1 opacity-70">
          {[1, 2, 3, 4, 5].map((i) => (
            <div 
              key={i} 
              className={`w-1.5 bg-cyan-400 rounded-t-sm shadow-[0_0_8px_#00f3ff] ${isPlaying ? `bar-${i}` : 'h-1'}`}
            ></div>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="z-10 group cursor-pointer relative py-2">
        <div className="w-full h-1 bg-cyan-950 rounded-full overflow-hidden">
          <div 
            className="h-full bg-cyan-400 shadow-[0_0_10px_#00f3ff] relative transition-all duration-100 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center z-10 text-cyan-400 mt-2">
        <Volume2 size={20} className="opacity-50 hover:opacity-100 transition-opacity cursor-pointer" />
        
        <div className="flex gap-6 items-center">
          <button onClick={skipPrev} className="hover:text-cyan-100 hover:shadow-[0_0_15px_#00f3ff] transition-all p-2 rounded-full">
            <SkipBack size={24} />
          </button>
          
          <button 
            onClick={togglePlay} 
            className="bg-cyan-500 text-zinc-950 hover:bg-cyan-400 hover:scale-105 transition-all p-3 rounded-full shadow-[0_0_15px_#00f3ff]"
          >
            {isPlaying ? <Pause size={28} className="fill-zinc-950" /> : <Play size={28} className="fill-zinc-950 ml-1" />}
          </button>
          
          <button onClick={skipNext} className="hover:text-cyan-100 hover:shadow-[0_0_15px_#00f3ff] transition-all p-2 rounded-full">
            <SkipForward size={24} />
          </button>
        </div>
        <div className="w-5" /> {/* Balance for volume icon */}
      </div>
    </div>
  );
}
