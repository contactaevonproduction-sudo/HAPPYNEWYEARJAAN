import { useMemo } from 'react';
import { Heart } from 'lucide-react';

interface FloatingHeartsProps {
  intensity?: 'subtle' | 'celebration';
}

export function FloatingHearts({ intensity = 'subtle' }: FloatingHeartsProps) {
  const hearts = useMemo(() => {
    const count = intensity === 'celebration' ? 18 : 9;
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${6 + ((i * 89) % 88)}%`,
      size: intensity === 'celebration' ? 12 + (i % 4) * 5 : 10 + (i % 3) * 4,
      duration: `${intensity === 'celebration' ? 9 + (i % 5) * 2 : 14 + (i % 6) * 2.5}s`,
      delay: `${(i * 1.4) % 10}s`,
      drift: `${i % 2 === 0 ? 1 : -1}${18 + (i % 4) * 14}px`,
      color: i % 3 === 0 ? '#e6c88a' : i % 3 === 1 ? '#e5a4b2' : '#f6efe2',
      opacity: intensity === 'celebration' ? 0.55 : 0.24,
    }));
  }, [intensity]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] overflow-hidden pointer-events-none select-none"
    >
      {hearts.map((h) => (
        <span
          key={h.id}
          className="animate-float-heart absolute -bottom-10"
          style={
            {
              left: h.left,
              '--duration': h.duration,
              '--delay': h.delay,
              '--drift-x': h.drift,
              opacity: h.opacity,
            } as React.CSSProperties
          }
        >
          <Heart
            size={h.size}
            strokeWidth={1.3}
            fill={h.color}
            color={h.color}
            className="drop-shadow-[0_0_8px_rgba(230,200,138,0.45)]"
          />
        </span>
      ))}
    </div>
  );
}
