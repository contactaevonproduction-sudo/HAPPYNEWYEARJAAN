import { useInView } from '../hooks/useReveal';

const PROMISE_PARAGRAPHS = [
  'Main aapse ek vaada karna chahta hoon.',
  'Main abhi apni zindagi ko behtar banane, apne career par focus karne aur khud ko us insaan mein badalne ki koshish kar raha hoon, jaisa mujhe banna chahiye.',
  'Jis din main apne kiye hue vaade ko poora kar paunga, jis din main apne pairon par khada ho paunga aur apne sapnon ko haqeeqat bana paunga, us din main naye hausle aur ek behtar insaan bankar aapke saamne aaunga. Aur phir aapse baat karunga.',
  'Main nahi chahta ki ye sirf kuch khoobsurat alfaaz bankar reh jaayein. Main chahta hoon ki ek din mere actions meri baaton se zyada kuch keh paayein.',
  'Tab tak apna khayal rakhiyega. Aur haan, main aapse kisi intezaar, kisi jawab ya kisi vaade ki umeed nahi kar raha. Bas apne aap se kiya hua ek vaada nibhana chahta hoon.',
];

export function PromiseSection() {
  const { ref, isVisible } = useInView(0.18);

  return (
    <section
      id="promise"
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} relative py-24 sm:py-32 px-5 sm:px-8`}
    >
      <div className="hairline-gold w-full max-w-2xl mx-auto mb-20 opacity-50" />

      <div className="max-w-3xl mx-auto text-center">
        <p className="text-xs tracking-[0.26em] uppercase text-[#e6c88a]/80 mb-4">
          Chapter VI · Looking Forward
        </p>

        <h2 className="font-serif text-[clamp(2rem,5vw,3.45rem)] leading-[1.12] font-medium gold-text-gradient text-balance mb-12">
          Ek Vaada... Jo Main Khud Se Kar Raha Hoon.
        </h2>

        {/* Animated golden border card with large glowing heart */}
        <div className="relative rounded-[28px] p-[1.5px] overflow-hidden shadow-[0_32px_90px_-30px_rgba(230,200,138,0.22)]">
          {/* Rotating conic champagne-gold shimmer border */}
          <div
            aria-hidden="true"
            className="animate-slow-spin absolute -inset-[60%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(230,200,138,0.75)_60deg,transparent_125deg,rgba(229,164,178,0.55)_210deg,transparent_280deg,rgba(230,200,138,0.45)_330deg,transparent_360deg)]"
          />

          <div className="relative rounded-[26.5px] bg-gradient-to-b from-[#0b1022]/96 via-[#080c1a]/98 to-[#060913]/98 px-7 py-12 sm:px-14 sm:py-16">
            {/* Large glowing heart focal anchor */}
            <div className="flex justify-center mb-9">
              <svg
                viewBox="0 0 80 80"
                className="w-16 h-16 sm:w-20 sm:h-20 animate-heartbeat"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="promiseHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff7e2" />
                    <stop offset="45%" stopColor="#e6c88a" />
                    <stop offset="100%" stopColor="#e5a4b2" />
                  </linearGradient>
                </defs>
                <path
                  d="M40 70S15 54 8.5 39C4.2 28.5 11.8 16 24.4 16c7 0 12.6 4 15.6 9.5C43 20 48.6 16 55.6 16 68.2 16 75.8 28.5 71.5 39 65 54 40 70 40 70z"
                  fill="url(#promiseHeartGrad)"
                  fillOpacity="0.88"
                />
              </svg>
            </div>

            <div className="space-y-5 font-sans text-[15.5px] sm:text-[17px] leading-[1.85] text-[#e6ddd0]/92 max-w-xl mx-auto">
              {PROMISE_PARAGRAPHS.map((line, i) => (
                <p
                  key={i}
                  className={
                    i === 0
                      ? 'font-serif text-2xl sm:text-[1.7rem] text-[#f6efe2]'
                      : i === PROMISE_PARAGRAPHS.length - 1
                        ? 'text-[#f2e8d7]'
                        : ''
                  }
                >
                  {line}
                </p>
              ))}
            </div>

            {/* Animated signature */}
            <div className="mt-12 pt-8 border-t border-[#e6c88a]/20 flex flex-col items-center">
              <p
                className="text-xl sm:text-2xl text-[#e6c88a] leading-snug"
                style={{ fontFamily: 'var(--font-hand)' }}
              >
                &mdash; Someone who genuinely wishes you happiness.{' '}
                <span className="text-[#e5a4b2]" aria-hidden="true">
                  &#9829;
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
