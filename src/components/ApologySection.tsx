import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useInView } from '../hooks/useReveal';
import { romanticAudio } from '../utils/audio';

interface BurstItem {
  id: number;
  tx: string;
  ty: string;
  size: number;
}

export function ApologySection() {
  const { ref, isVisible } = useInView(0.2);
  const [bursts, setBursts] = useState<BurstItem[]>([]);
  const [tapped, setTapped] = useState(false);

  const handleHeartTap = () => {
    romanticAudio.playChime('spark');
    setTapped(true);
    const stamp = Date.now();
    const next: BurstItem[] = Array.from({ length: 8 }, (_, i) => {
      const ang = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
      const dist = 60 + Math.random() * 85;
      return {
        id: stamp + i,
        tx: `${Math.cos(ang) * dist}px`,
        ty: `${Math.sin(ang) * dist - 40}px`,
        size: 12 + (i % 3) * 4,
      };
    });
    setBursts((prev) => [...prev.slice(-16), ...next]);
    window.setTimeout(() => {
      setBursts((prev) => prev.filter((item) => !next.some((n) => n.id === item.id)));
    }, 1850);
  };

  return (
    <section
      id="apology"
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} relative py-24 sm:py-32 px-5 sm:px-8`}
    >
      <div className="hairline-gold w-full max-w-xl mx-auto mb-20 opacity-50" />

      <div className="max-w-3xl mx-auto text-center">
        <p className="text-xs tracking-[0.26em] uppercase text-[#e5a4b2]/85 mb-4">
          Chapter IV · Sincere Words
        </p>

        <h2 className="font-serif text-[clamp(2.2rem,5.5vw,3.85rem)] leading-[1.12] font-medium rose-gold-gradient text-balance mb-12">
          Ek Dil Se Sorry...{' '}
          <span className="text-[#e5a4b2]" aria-hidden="true">
            &#9829;
          </span>
        </h2>

        <div className="space-y-6 font-sans text-[15.5px] sm:text-[17px] leading-[1.88] text-[#e6ddd0]/92 max-w-2xl mx-auto">
          <p className="font-serif text-2xl sm:text-[1.75rem] text-[#f6efe2]">
            Shunaaa Pakhiiii,
          </p>
          <p>
            Agar meri kisi baat, kisi galti, kisi behaviour ya kisi situation ki wajah se aapko
            kabhi bura laga ho, toh I am genuinely sorry.
          </p>
          <p>
            Main ye nahi kahunga ki meri koi galti thi hi nahi. Ho sakta hai mujhse bhi galtiyan
            hui hon. Ho sakta hai main apni feelings aur apni baatein theek se samjha nahi paaya.
            Lekin mera intention kabhi aapko hurt karna nahi tha.
          </p>
          <p>
            Main bas chahta hoon ki aap kabhi meri taraf se bhi poori baat samajh paayein.
          </p>
          <p className="font-serif italic text-xl sm:text-2xl text-[#e6c88a] pt-2">
            Aapko kisi baat ka jawab dene ki zaroorat nahi hai. Main bas apne dil ki baat kehna
            chahta tha.
          </p>
        </div>

        {/* Animated interactive golden heart underneath */}
        <div className="mt-14 flex flex-col items-center">
          <div className="relative flex items-center justify-center">
            {bursts.map((b) => (
              <span
                key={b.id}
                aria-hidden="true"
                className="animate-burst-heart pointer-events-none absolute"
                style={
                  {
                    '--tx': b.tx,
                    '--ty': b.ty,
                  } as React.CSSProperties
                }
              >
                <Heart
                  size={b.size}
                  className="text-[#e6c88a] fill-[#e5a4b2]/70"
                  strokeWidth={1.2}
                />
              </span>
            ))}

            <button
              type="button"
              onClick={handleHeartTap}
              aria-label="Tap the golden heart to send soft sparks"
              className="group relative w-24 h-24 rounded-full flex items-center justify-center border border-[#e6c88a]/25 bg-[#0c1122]/55 hover:border-[#e6c88a]/55 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
            >
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 animate-heartbeat transition-transform duration-200 group-active:scale-90"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="apologyGoldHeart" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fff3cf" />
                    <stop offset="50%" stopColor="#e6c88a" />
                    <stop offset="100%" stopColor="#d98ea0" />
                  </linearGradient>
                </defs>
                <path
                  d="M32 56s-20-12.5-25-24.5C3.5 23 9.5 13 19.5 13c5.6 0 10.2 3.2 12.5 7.7C34.3 16.2 38.9 13 44.5 13 54.5 13 60.5 23 57 31.5 52 43.5 32 56 32 56z"
                  fill="url(#apologyGoldHeart)"
                />
              </svg>
            </button>
          </div>
          <p className="mt-4 text-xs text-[#9aa3b5]/80 tracking-wide">
            {tapped ? 'Sent with genuine sincerity.' : 'Tap the golden heart'}
          </p>
        </div>
      </div>
    </section>
  );
}
