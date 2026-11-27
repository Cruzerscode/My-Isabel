import { Play, Pause, ChevronsRight } from 'lucide-react';

interface FloatingMusicPlayerProps {
  isPlaying: boolean;
  trackLabel: string;
  onTogglePlay: () => void;
  onNextTrack: () => void;
}

export function FloatingMusicPlayer({
  isPlaying,
  trackLabel,
  onTogglePlay,
  onNextTrack,
}: FloatingMusicPlayerProps) {
  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      <div className="flex items-center gap-2.5 rounded-full backdrop-blur-md bg-black/20 border border-white/5 px-3 py-1.5 opacity-35 hover:opacity-90 focus-within:opacity-90 transition-opacity duration-300 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        {/* Tiny Animated Sound-Wave Equalizer Icon */}
        <span
          aria-hidden="true"
          className="flex h-3.5 items-end gap-[2px] px-0.5"
        >
          <span
            className={`w-[2px] h-3 rounded-full bg-[#D4A373]/85 origin-bottom transition-transform ${
              isPlaying ? 'animate-eq-1' : 'scale-y-[0.35] opacity-55'
            }`}
          />
          <span
            className={`w-[2px] h-3.5 rounded-full bg-[#FAF6F0]/80 origin-bottom transition-transform ${
              isPlaying ? 'animate-eq-2' : 'scale-y-[0.55] opacity-55'
            }`}
          />
          <span
            className={`w-[2px] h-2.5 rounded-full bg-[#D4A373]/85 origin-bottom transition-transform ${
              isPlaying ? 'animate-eq-3' : 'scale-y-[0.35] opacity-55'
            }`}
          />
        </span>

        {/* Subtle Muted Track Label */}
        <span className="text-[11px] font-medium tracking-wide text-[#FAF6F0]/75 truncate max-w-[130px] sm:max-w-[175px] select-none">
          {trackLabel || 'Chris Brown • R&B'}
        </span>

        {/* Minimalist Play / Pause */}
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Pause music' : 'Play music'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#FAF6F0]/80 hover:text-[#D4A373] hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4A373]"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 ml-0.5" />
          )}
        </button>

        {/* Minimalist Next Track (>>) */}
        <button
          type="button"
          onClick={onNextTrack}
          aria-label="Next Chris Brown track"
          title="Next track"
          className="flex h-7 w-7 items-center justify-center rounded-full text-[#FAF6F0]/75 hover:text-[#D4A373] hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4A373]"
        >
          <ChevronsRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
