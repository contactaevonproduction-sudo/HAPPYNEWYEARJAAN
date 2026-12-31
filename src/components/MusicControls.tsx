import { useEffect, useRef, useState } from 'react';
import { Music, RotateCcw, Upload, Volume2, VolumeX, X } from 'lucide-react';
import { romanticAudio } from '../utils/audio';

interface MusicControlsProps {
  isMuted: boolean;
  onToggleMute: () => void;
}

export function MusicControls({ isMuted, onToggleMute }: MusicControlsProps) {
  const [open, setOpen] = useState(false);
  const [track, setTrack] = useState(() => romanticAudio.getTrackInfo());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return romanticAudio.subscribe(() => {
      setTrack(romanticAudio.getTrackInfo());
    });
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    romanticAudio.loadCustomSong(file);
    e.target.value = '';
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2.5">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Compact pop-up Hindi song switcher panel */}
      {open && (
        <div className="w-[270px] sm:w-[290px] rounded-2xl glass-midnight p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85)] border border-[#e6c88a]/25 animate-reveal-up">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#e6c88a]/85 mb-0.5">
                Now Playing
              </p>
              <p className="text-sm font-serif text-[#f6efe2] truncate" title={track.title}>
                {track.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close song panel"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#c9bfb0] hover:text-[#f6efe2] hover:bg-white/5 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 mb-3">
            <button
              type="button"
              onClick={onToggleMute}
              className="flex-1 min-h-[38px] px-3 rounded-full border border-[#e6c88a]/30 bg-[#0b1122]/80 hover:border-[#e6c88a]/60 text-xs text-[#f6efe2] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#c9bfb0]" />
                  <span>Unmute</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#e6c88a]" />
                  <span>Mute</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => romanticAudio.restart()}
              aria-label="Replay song from start"
              className="min-h-[38px] px-3 rounded-full border border-[#e6c88a]/20 bg-[#0b1122]/70 hover:border-[#e6c88a]/50 text-xs text-[#d5ccc0] hover:text-[#f6efe2] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Replay</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[40px] px-3.5 rounded-full bg-gradient-to-r from-[#d8b46d] via-[#ebd197] to-[#d8b46d] text-[#17120b] text-xs font-semibold tracking-[0.06em] inline-flex items-center justify-center gap-2 transition-transform duration-200 hover:scale-[1.01] active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Add Your Own Hindi Song</span>
          </button>

          {track.isCustom && (
            <button
              type="button"
              onClick={() => romanticAudio.useBuiltInSong()}
              className="w-full mt-2 min-h-[34px] text-[11px] text-[#c9bfb0] hover:text-[#e6c88a] transition-colors cursor-pointer"
            >
              Switch back to Bansuri Love Ballad
            </button>
          )}
        </div>
      )}

      {/* Compact single trigger button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open Hindi song controls"
        className="min-h-[44px] px-4 rounded-full glass-midnight border border-[#e6c88a]/30 hover:border-[#e6c88a]/65 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.85)] text-xs text-[#f6efe2] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
      >
        <Music className={`w-3.5 h-3.5 ${isMuted ? 'text-[#9aa3b5]' : 'text-[#e6c88a]'}`} />
        <span className="max-w-[125px] truncate">
          {track.isCustom ? track.title : 'Hindi Love Song'}
        </span>
      </button>
    </div>
  );
}
