import { useEffect, useRef, useState } from 'react';
import { Heart, Mail, RotateCcw, Sparkles } from 'lucide-react';
import { romanticAudio } from '../utils/audio';

interface FinaleSectionProps {
  onLaunchGrandFinale: () => void;
  onReplayFireworks: () => void;
  onTriggerSurprise: () => void;
}

export function FinaleSection({
  onLaunchGrandFinale,
  onReplayFireworks,
  onTriggerSurprise,
}: FinaleSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'counting' | 'revealed'>('idle');
  const [count, setCount] = useState<number>(3);
  const [surpriseMessage, setSurpriseMessage] = useState<string>('');
  const timersRef = useRef<number[]>([]);
  const autoTriggeredRef = useRef(false);

  const startSequence = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setPhase('counting');
    setCount(3);
    romanticAudio.playChime('spark');

    timersRef.current.push(
      window.setTimeout(() => {
        setCount(2);
        romanticAudio.playChime('spark');
      }, 950)
    );
    timersRef.current.push(
      window.setTimeout(() => {
        setCount(1);
        romanticAudio.playChime('spark');
      }, 1900)
    );
    timersRef.current.push(
      window.setTimeout(() => {
        setPhase('revealed');
        romanticAudio.playChime('finale');
        onLaunchGrandFinale();
      }, 2850)
    );
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !autoTriggeredRef.current) {
            autoTriggeredRef.current = true;
            startSequence();
          }
        });
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFinalSurprise = () => {
    romanticAudio.playChime('finale');
    onTriggerSurprise();
    setSurpriseMessage('May every star in 2027 shine gently in your favor, Pakhiiii.');
  };

  return (
    <section
      id="finale"
      ref={sectionRef}
      className="relative min-h-[100svh] flex flex-col items-center justify-center px-5 sm:px-8 py-28 overflow-hidden"
    >
      {/* Subtle dark atmospheric vignette so fireworks shine clearly behind */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-transparent via-[#04060d]/35 to-[#05070e]/90 pointer-events-none"
      />

      <div className="relative z-10 max-w-3xl w-full mx-auto text-center flex flex-col items-center">
        {phase === 'counting' ? (
          <div className="min-h-[300px] flex flex-col items-center justify-center">
            <p className="text-xs tracking-[0.28em] uppercase text-[#e6c88a]/80 mb-6">
              Make a Wish
            </p>
            <span
              key={count}
              className="animate-digit-tick font-serif text-[clamp(5.5rem,18vw,10rem)] leading-none font-medium gold-text-gradient drop-shadow-[0_0_40px_rgba(230,200,138,0.45)]"
            >
              {count}...
            </span>
          </div>
        ) : (
          <div className="animate-reveal-up flex flex-col items-center">
            <p className="text-xs tracking-[0.28em] uppercase text-[#e6c88a]/85 mb-6">
              The Grand Finale · 2027
            </p>

            <h2 className="font-serif text-[clamp(2.3rem,6.6vw,4.6rem)] leading-[1.08] font-medium gold-text-gradient text-balance mb-7">
              Happy New Year in Advance, Shunaaa Pakhiiii!{' '}
              <span className="text-[#e5a4b2]" aria-hidden="true">
                &#9829;
              </span>
            </h2>

            <p className="font-sans text-[16px] sm:text-lg leading-[1.82] text-[#ece4d7] max-w-xl mb-5">
              May this new year bring you endless happiness, beautiful opportunities, peace, good
              health and countless reasons to smile.
            </p>

            <p className="font-serif italic text-xl sm:text-2xl text-[#e6c88a] max-w-xl leading-relaxed mb-10">
              &ldquo;Chahe humari kahaani aage kisi bhi mod par jaaye, main dil se chahta hoon ki
              aap hamesha khush rahein.&rdquo;
            </p>

            <div className="flex items-center justify-center gap-3 text-[#f6efe2] mb-12">
              <Heart className="w-4 h-4 text-[#e5a4b2] fill-[#e5a4b2]" aria-hidden="true" />
              <span className="font-serif text-xl sm:text-2xl tracking-wide">
                Take care of yourself, Pakhiiii.
              </span>
              <Heart className="w-4 h-4 text-[#e5a4b2] fill-[#e5a4b2]" aria-hidden="true" />
            </div>

            {surpriseMessage && (
              <p className="animate-reveal-up mb-8 text-sm sm:text-base text-[#f4bac6] font-serif italic max-w-md">
                {surpriseMessage}
              </p>
            )}

            {/* Working interactive finale buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={startSequence}
                className="cta-shimmer overflow-hidden gold-cta-glow min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#d8b46d] via-[#ebd197] to-[#d8b46d] text-[#17120b] text-xs font-semibold tracking-[0.15em] uppercase inline-flex items-center gap-2 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Replay Finale</span>
              </button>

              <button
                type="button"
                onClick={onReplayFireworks}
                className="min-h-[48px] px-6 py-3 rounded-full border border-[#e6c88a]/35 bg-[#0c1224]/75 hover:border-[#e6c88a]/65 text-xs font-medium tracking-[0.13em] uppercase text-[#f6efe2] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#e6c88a]" />
                <span>Replay Fireworks</span>
              </button>

              <button
                type="button"
                onClick={handleFinalSurprise}
                className="min-h-[48px] px-6 py-3 rounded-full border border-[#e5a4b2]/35 bg-[#1a1020]/65 hover:border-[#e5a4b2]/70 text-xs font-medium tracking-[0.13em] uppercase text-[#f6efe2] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Heart className="w-3.5 h-3.5 text-[#e5a4b2]" />
                <span>Final Surprise</span>
              </button>

              <a
                href="#letter"
                className="min-h-[48px] px-5 py-3 rounded-full text-xs tracking-[0.13em] uppercase text-[#c9bfb0] hover:text-[#e6c88a] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Read Letter Again</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* Quiet footer */}
      <footer className="relative z-10 mt-24 text-center text-xs text-[#9aa3b5]/65 tracking-wide">
        A Little Universe, Made With Love · For Shunaaa Pakhiiii
      </footer>
    </section>
  );
}
