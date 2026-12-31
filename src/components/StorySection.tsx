import { useInView } from '../hooks/useReveal';

const LEFT_COLUMN = [
  {
    title: 'How Doubts Grow',
    body: 'Sometimes situations are misunderstood, sometimes other people’s words create doubts, and sometimes moments pass before the complete truth can ever be seen.',
  },
  {
    title: 'What I Never Wanted',
    body: 'I never wanted you to see me as someone who intentionally wanted to hurt you. Whatever happened affected you deeply, and I never want to dismiss your feelings or force you to accept my side.',
  },
];

const RIGHT_COLUMN = [
  {
    title: 'Unspoken Things',
    body: 'There were misunderstandings, things heard from someone else’s perspective, and words that perhaps I could not explain calmly and properly when the moment mattered most.',
  },
  {
    title: 'No Blame, Only Honesty',
    body: 'I am not making this to blame anyone, prove someone wrong, or make you feel guilty. I simply wish I had communicated better — and I am genuinely sorry for the pain and disappointment you experienced.',
  },
];

export function StorySection() {
  const { ref, isVisible } = useInView(0.18);

  return (
    <section
      id="story"
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} relative py-24 sm:py-32 px-5 sm:px-8`}
    >
      <div className="hairline-gold w-full max-w-2xl mx-auto mb-20 opacity-50" />

      <div className="max-w-5xl mx-auto">
        <div className="max-w-2xl mx-auto text-center mb-16 sm:mb-20">
          <p className="text-xs tracking-[0.26em] uppercase text-[#e6c88a]/80 mb-4">
            Chapter III · Clearing the Silence
          </p>
          <h2 className="font-serif text-[clamp(2rem,5vw,3.45rem)] leading-[1.12] font-medium text-[#f6efe2] text-balance">
            Kaash Aap Meri Baat Samajh Paati...
          </h2>
        </div>

        {/* Two-column editorial storytelling layout on desktop, single column on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 relative">
          {/* Subtle vertical center hairline on desktop */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute left-1/2 top-2 bottom-2 w-px bg-gradient-to-b from-transparent via-[#e6c88a]/25 to-transparent"
          />

          <div className="space-y-12">
            {LEFT_COLUMN.map((item, idx) => (
              <article key={item.title} className="space-y-3.5">
                <p className="text-xs tracking-[0.2em] text-[#e6c88a]/80">
                  0{idx + 1}. {item.title}
                </p>
                <p className="font-sans text-[15px] sm:text-base leading-[1.82] text-[#dfd6c7]/92 max-w-prose">
                  {item.body}
                </p>
              </article>
            ))}
          </div>

          <div className="space-y-12 md:pt-10">
            {RIGHT_COLUMN.map((item, idx) => (
              <article key={item.title} className="space-y-3.5">
                <p className="text-xs tracking-[0.2em] text-[#e5a4b2]/85">
                  0{idx + 3}. {item.title}
                </p>
                <p className="font-sans text-[15px] sm:text-base leading-[1.82] text-[#dfd6c7]/92 max-w-prose">
                  {item.body}
                </p>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-16 pt-10 border-t border-[#e6c88a]/15 text-center max-w-2xl mx-auto">
          <p className="font-serif italic text-xl sm:text-2xl text-[#f2e8d7] leading-relaxed">
            &ldquo;Not to change the past, not to demand anything — just so the truth rests softly
            between us.&rdquo;
          </p>
        </div>
      </div>
    </section>
  );
}
