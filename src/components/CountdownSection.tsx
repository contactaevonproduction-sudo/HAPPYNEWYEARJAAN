import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Heart, Sparkles } from 'lucide-react';

// 1 January 2027, 12:00 AM IST (UTC+05:30) = 31 Dec 2026, 18:30:00 UTC
const TARGET_TIMESTAMP = Date.UTC(2026, 11, 31, 18, 30, 0);

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calculateRemaining(): CountdownState {
  const diff = TARGET_TIMESTAMP - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, expired: false };
}

interface CountdownSectionProps {
  onCelebrationStart: () => void;
  onReplayFireworks: () => void;
}

export function CountdownSection({
  onCelebrationStart,
  onReplayFireworks,
}: CountdownSectionProps) {
  const [time, setTime] = useState<CountdownState>(() => calculateRemaining());
  const celebrationTriggeredRef = useRef(false);

  useEffect(() => {
    if (time.expired && !celebrationTriggeredRef.current) {
      celebrationTriggeredRef.current = true;
      onCelebrationStart();
    }
  }, [time.expired, onCelebrationStart]);

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = calculateRemaining();
      setTime(next);
      if (next.expired) {
        window.clearInterval(id);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      id="countdown"
      className="relative min-h-[100svh] flex flex-col items-center justify-center px-5 sm:px-8 pt-24 pb-16"
    >
      <div className="max-w-4xl w-full mx-auto text-center">
        <p className="text-xs tracking-[0.26em] uppercase text-[#c9bfb0]/85 mb-5">
          1 January 2027 · 12:00 AM IST
        </p>

        {!time.expired ? (
          <>
            <h1 className="font-serif text-[clamp(2.35rem,6.5vw,4.5rem)] leading-[1.06] font-medium gold-text-gradient text-balance mb-5">
              For You, Shunaaa Pakhiiii
            </h1>

            <p className="text-[15px] sm:text-base text-[#d5ccc0]/90 max-w-xl mx-auto leading-relaxed mb-12">
              Counting down to a brand-new year... and a thousand beautiful possibilities.
            </p>

            {/* 4 animated counters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-5 max-w-3xl mx-auto mb-12">
              {[
                { label: 'Days', value: pad(time.days) },
                { label: 'Hours', value: pad(time.hours) },
                { label: 'Minutes', value: pad(time.minutes) },
                { label: 'Seconds', value: pad(time.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="glass-midnight rounded-2xl px-4 py-6 sm:py-8 flex flex-col items-center justify-center"
                >
                  <span
                    key={unit.value}
                    className="animate-digit-tick font-serif tabular-nums text-[clamp(2.6rem,6vw,4rem)] leading-none font-medium text-[#f6efe2] mb-2.5"
                  >
                    {unit.value}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.24em] text-[#e6c88a]/85">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="animate-reveal-up mb-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full border border-[#e6c88a]/35 bg-[#e5a4b2]/10 mb-6">
              <Heart className="w-8 h-8 text-[#e5a4b2] fill-[#e5a4b2]/60 animate-heartbeat" />
            </div>
            <h1 className="font-serif text-[clamp(2.5rem,7vw,5rem)] leading-[1.08] font-medium gold-text-gradient text-balance mb-5">
              Happy New Year, Shunaaa Pakhiiii!{' '}
              <span className="text-[#e5a4b2]" aria-hidden="true">
                &#9829;
              </span>
            </h1>
            <p className="text-base sm:text-lg text-[#e8dfd2] max-w-xl mx-auto leading-relaxed">
              The clock has struck midnight. May 2027 fill every chapter of your life with warmth,
              peace, courage, and endless reasons to smile.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onReplayFireworks}
            className="min-h-[46px] px-6 py-2.5 rounded-full border border-[#e6c88a]/35 bg-[#0c1224]/70 hover:bg-[#e6c88a]/12 hover:border-[#e6c88a]/65 text-[#f6efe2] text-xs font-medium tracking-[0.14em] uppercase inline-flex items-center gap-2 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#e6c88a]" />
            <span>Launch Fireworks</span>
          </button>

          <a
            href="#sky"
            className="min-h-[46px] px-6 py-2.5 rounded-full text-[#d5ccc0] hover:text-[#e6c88a] text-xs font-medium tracking-[0.14em] uppercase inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <span>Begin the Story</span>
            <ChevronDown className="w-4 h-4 animate-gentle-bob" />
          </a>
        </div>
      </div>

      {/* Bottom hairline divider */}
      <div className="hairline-gold w-full max-w-2xl absolute bottom-0 left-1/2 -translate-x-1/2 opacity-60" />
    </section>
  );
}
