import { useState } from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface IntroGateProps {
  onOpen: () => void;
}

export function IntroGate({ onOpen }: IntroGateProps) {
  const [opening, setOpening] = useState(false);

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    onOpen();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center px-6 transition-all duration-[1100ms] ease-out ${
        opening ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 75% 60% at 50% 42%, rgba(28, 36, 68, 0.42) 0%, rgba(5, 7, 14, 0.88) 70%, rgba(5, 7, 14, 0.96) 100%)',
      }}
    >
      {/* Expanding luminous heart pulse on click */}
      {opening && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <Heart
            className="w-28 h-28 text-[#f2b1be] fill-[#e5a4b2]/40 transition-all duration-[1000ms] ease-out scale-[3.6] opacity-0"
            strokeWidth={1}
          />
        </div>
      )}

      <div className="relative z-10 max-w-xl w-full text-center flex flex-col items-center">
        {/* Minimal celestial emblem */}
        <div className="mb-8 flex items-center justify-center">
          <div className="relative flex items-center justify-center w-16 h-16 rounded-full border border-[#e6c88a]/30 bg-[#0b1122]/40 backdrop-blur-sm">
            <Heart
              className="w-7 h-7 text-[#e6c88a] fill-[#e5a4b2]/35 animate-heartbeat"
              strokeWidth={1.35}
            />
          </div>
        </div>

        <p className="text-xs tracking-[0.28em] uppercase text-[#c9bfb0]/80 mb-5">
          A Little Universe · Made With Love
        </p>

        <h1 className="font-serif text-[clamp(2.35rem,7vw,4.35rem)] leading-[1.08] font-medium tracking-[-0.01em] gold-text-gradient text-balance mb-5">
          Heyyy, Shunaaa Pakhiiii...{' '}
          <span className="inline-block align-baseline text-[#e5a4b2] not-italic" aria-hidden="true">
            &#9829;
          </span>
        </h1>

        <p className="font-sans text-[15px] sm:text-base leading-relaxed text-[#d7cfc2]/90 max-w-sm mb-11">
          Someone has made a little something for you.
        </p>

        <button
          type="button"
          onClick={handleOpen}
          className="group relative overflow-hidden cta-shimmer gold-cta-glow min-h-[52px] px-9 py-3.5 rounded-full bg-gradient-to-r from-[#d8b46d] via-[#ebd197] to-[#d8b46d] text-[#14110b] font-sans text-xs sm:text-[13px] font-semibold tracking-[0.18em] uppercase transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a] focus-visible:ring-offset-4 focus-visible:ring-offset-[#05070e] inline-flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <span>Open Your Surprise</span>
          <Sparkles className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" />
        </button>

        <p className="mt-6 text-[12px] text-[#9aa3b5]/75 tracking-wide">
          Best experienced with sound on · soulful Hindi love song included
        </p>
      </div>
    </div>
  );
}
