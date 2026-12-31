import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useInView, usePrefersReducedMotion } from '../hooks/useReveal';

const MESSAGE_LINES = [
  'Main nahi jaanta ki aapke dil mein mere liye ab kya hai...',
  'Main ye bhi nahi jaanta ki meri baaton ka ab aap par koi asar hota hai ya nahi...',
  'Lekin ek baat zaroor kehna chahta hoon...',
  'Jo kuch bhi hua, uska mujhe dil se afsos hai.',
  'Kaash kuch baatein waqt par samajh aayi hoti, kaash kuch galatfahmiyan paida hi nahi hui hoti.',
];

export function MessageSection() {
  const { ref, isVisible } = useInView(0.28);
  const reduced = usePrefersReducedMotion();

  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const [runId, setRunId] = useState(0);
  const timerRef = useRef<number | null>(null);

  const startReplay = useCallback(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setLineIndex(0);
    setCharIndex(0);
    setFinished(false);
    setRunId((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    if (reduced) {
      setLineIndex(MESSAGE_LINES.length);
      setFinished(true);
      return;
    }

    if (lineIndex >= MESSAGE_LINES.length) {
      setFinished(true);
      return;
    }

    const currentLine = MESSAGE_LINES[lineIndex];
    if (charIndex < currentLine.length) {
      timerRef.current = window.setTimeout(() => {
        setCharIndex((c) => c + 1);
      }, 34);
    } else {
      timerRef.current = window.setTimeout(() => {
        setLineIndex((l) => l + 1);
        setCharIndex(0);
      }, 650);
    }

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [isVisible, lineIndex, charIndex, reduced, runId]);

  return (
    <section
      id="message"
      ref={ref}
      className="relative py-24 sm:py-32 px-5 sm:px-8"
    >
      <div className="hairline-gold w-full max-w-xl mx-auto mb-20 opacity-50" />

      <div className="max-w-3xl mx-auto text-center">
        <p className="text-xs tracking-[0.26em] uppercase text-[#e6c88a]/80 mb-4">
          Chapter II · Quiet Truths
        </p>

        <h2 className="font-serif text-[clamp(2.1rem,5.2vw,3.6rem)] leading-[1.12] font-medium gold-text-gradient text-balance mb-12">
          Ek Chhoti Si Baat...{' '}
          <span className="text-[#e5a4b2]" aria-hidden="true">
            &#9829;
          </span>
        </h2>

        <div className="glass-midnight rounded-3xl px-7 py-10 sm:px-14 sm:py-14 text-left sm:text-center space-y-6 min-h-[280px] flex flex-col justify-center">
          {MESSAGE_LINES.map((line, idx) => {
            if (idx > lineIndex && !finished) {
              return (
                <p
                  key={idx}
                  aria-hidden="true"
                  className="font-serif text-xl sm:text-2xl leading-relaxed opacity-0 select-none"
                >
                  {line}
                </p>
              );
            }

            const text =
              idx < lineIndex || finished ? line : line.slice(0, charIndex);
            const showCaret = idx === lineIndex && !finished && !reduced;

            return (
              <p
                key={idx}
                className={`font-serif text-[1.28rem] sm:text-[1.6rem] leading-[1.52] transition-opacity duration-700 ${
                  idx === MESSAGE_LINES.length - 1
                    ? 'text-[#f6efe2] italic'
                    : 'text-[#e8dfd2]'
                }`}
              >
                {text}
                {showCaret && (
                  <span
                    aria-hidden="true"
                    className="inline-block w-[2px] h-[1.1em] ml-1 align-middle bg-[#e6c88a] animate-caret"
                  />
                )}
              </p>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={startReplay}
            className="min-h-[40px] px-4 rounded-full text-xs tracking-[0.14em] uppercase text-[#c9bfb0] hover:text-[#e6c88a] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay Message</span>
          </button>
        </div>
      </div>
    </section>
  );
}
