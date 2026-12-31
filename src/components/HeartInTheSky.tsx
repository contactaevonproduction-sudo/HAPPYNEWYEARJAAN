import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { romanticAudio } from '../utils/audio';

interface SkyParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  size: number;
  alpha: number;
  color: string;
  phase: number;
}

interface TapRipple {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

export function HeartInTheSky() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    w: number;
    h: number;
    particles: SkyParticle[];
    ripples: TapRipple[];
    mode: 'drifting' | 'gathering' | 'formed';
    gatherProgress: number;
    inView: boolean;
    tapCount: number;
    autoTimer: number | null;
    reduced: boolean;
  }>({
    w: 960,
    h: 560,
    particles: [],
    ripples: [],
    mode: 'drifting',
    gatherProgress: 0,
    inView: false,
    tapCount: 0,
    autoTimer: null,
    reduced: false,
  });

  const [revealed, setRevealed] = useState(false);
  const [tapHint, setTapHint] = useState('Tap anywhere in the sky to place glowing stars');

  const computeHeartTargets = (w: number, h: number, count: number) => {
    const cx = w / 2;
    const cy = h * 0.48;
    const scale = Math.min(w, h) * 0.0215;
    const targets: { x: number; y: number }[] = [];

    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      const jitter = 0.92 + (i % 7) * 0.026;
      targets.push({
        x: cx + hx * scale * jitter,
        y: cy + hy * scale * jitter,
      });
    }
    return targets;
  };

  const triggerGather = useCallback(() => {
    const s = stateRef.current;
    if (s.mode === 'gathering' || s.mode === 'formed') return;
    s.mode = 'gathering';
    s.gatherProgress = 0;
    const targets = computeHeartTargets(s.w, s.h, s.particles.length);
    s.particles.forEach((p, idx) => {
      p.tx = targets[idx].x;
      p.ty = targets[idx].y;
    });
    setTapHint('Watch the stars come together...');
    romanticAudio.playChime('letter');
    window.setTimeout(() => {
      stateRef.current.mode = 'formed';
      setRevealed(true);
      setTapHint('');
    }, s.reduced ? 50 : 1900);
  }, []);

  const resetSky = () => {
    const s = stateRef.current;
    s.mode = 'drifting';
    s.gatherProgress = 0;
    s.tapCount = 0;
    setRevealed(false);
    setTapHint('Tap anywhere in the sky to place glowing stars');
    s.particles.forEach((p) => {
      p.x = Math.random() * s.w;
      p.y = Math.random() * s.h;
      p.vx = (Math.random() - 0.5) * 0.45;
      p.vy = (Math.random() - 0.5) * 0.45;
    });
    if (s.autoTimer) window.clearTimeout(s.autoTimer);
    s.autoTimer = window.setTimeout(triggerGather, 5200);
  };

  const handleTap = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const s = stateRef.current;

    romanticAudio.playChime('spark');
    s.ripples.push({ x, y, r: 4, alpha: 0.9 });

    // Spawn 10 luminous stars at tap location
    const colors = ['#fff5d6', '#e6c88a', '#f4bac6', '#e5a4b2'];
    const addCount = s.mode === 'formed' ? 8 : 12;
    for (let i = 0; i < addCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.4 + Math.random() * 1.4;
      s.particles.push({
        x: x + (Math.random() - 0.5) * 10,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        tx: x,
        ty: y,
        size: 1.5 + Math.random() * 2.0,
        alpha: 0.95,
        color: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Recompute heart targets if adding extra stars during/after formation
    if (s.particles.length > 260) {
      s.particles.splice(0, s.particles.length - 260);
    }
    if (s.mode === 'formed' || s.mode === 'gathering') {
      const targets = computeHeartTargets(s.w, s.h, s.particles.length);
      s.particles.forEach((p, idx) => {
        p.tx = targets[idx].x;
        p.ty = targets[idx].y;
      });
    } else {
      s.tapCount += 1;
      if (s.tapCount >= 2) {
        if (s.autoTimer) window.clearTimeout(s.autoTimer);
        window.setTimeout(triggerGather, 900);
      } else {
        setTapHint('Tap once more to awaken the heart');
      }
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    s.reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const initParticles = (w: number, h: number) => {
      const count = w < 640 ? 110 : 165;
      const colors = ['#fff5dc', '#e6c88a', '#f4bac6', '#e5a4b2'];
      const targets = computeHeartTargets(w, h, count);
      s.particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        tx: targets[i].x,
        ty: targets[i].y,
        size: 1.4 + Math.random() * 1.9,
        alpha: 0.5 + Math.random() * 0.5,
        color: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.w = Math.max(300, rect.width);
      s.h = Math.max(420, rect.height);
      canvas.width = Math.floor(s.w * dpr);
      canvas.height = Math.floor(s.h * dpr);
      canvas.style.width = `${s.w}px`;
      canvas.style.height = `${s.h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (s.particles.length === 0) {
        initParticles(s.w, s.h);
      } else {
        const targets = computeHeartTargets(s.w, s.h, s.particles.length);
        s.particles.forEach((p, idx) => {
          p.tx = targets[idx].x;
          p.ty = targets[idx].y;
        });
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !s.inView) {
            s.inView = true;
            if (s.reduced) {
              s.particles.forEach((p) => {
                p.x = p.tx;
                p.y = p.ty;
              });
              s.mode = 'formed';
              setRevealed(true);
              setTapHint('');
            } else {
              s.autoTimer = window.setTimeout(triggerGather, 3600);
            }
          }
        });
      },
      { threshold: 0.35 }
    );
    observer.observe(container);

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, s.w, s.h);

      // Soft central luminous glow once heart forms
      if (s.mode === 'gathering' || s.mode === 'formed') {
        s.gatherProgress = Math.min(1, s.gatherProgress + 0.015);
        const rad = ctx.createRadialGradient(
          s.w / 2,
          s.h * 0.48,
          10,
          s.w / 2,
          s.h * 0.48,
          Math.min(s.w, s.h) * 0.45
        );
        rad.addColorStop(0, `rgba(229, 164, 178, ${0.18 * s.gatherProgress})`);
        rad.addColorStop(0.5, `rgba(230, 200, 138, ${0.07 * s.gatherProgress})`);
        rad.addColorStop(1, 'rgba(5, 7, 14, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, s.w, s.h);
      }

      // Draw particles
      for (let i = 0; i < s.particles.length; i++) {
        const p = s.particles[i];
        p.phase += 0.032;
        if (s.mode === 'drifting') {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > s.w) p.vx *= -1;
          if (p.y < 0 || p.y > s.h) p.vy *= -1;
        } else {
          const ease = s.mode === 'formed' ? 0.055 : 0.038;
          const breath = s.mode === 'formed' ? Math.sin(p.phase * 0.6) * 2.2 : 0;
          p.x += (p.tx + breath - p.x) * ease;
          p.y += (p.ty + breath - p.y) * ease;
        }

        const twinkle = 0.68 + 0.32 * Math.sin(p.phase);
        ctx.globalAlpha = Math.min(1, p.alpha * twinkle);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.size > 1.7) {
          ctx.globalAlpha = Math.min(1, p.alpha * twinkle * 0.25);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw tap ripples
      for (let i = s.ripples.length - 1; i >= 0; i--) {
        const rip = s.ripples[i];
        rip.r += 2.6;
        rip.alpha -= 0.025;
        if (rip.alpha <= 0) {
          s.ripples.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = rip.alpha;
        ctx.strokeStyle = '#e6c88a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
      if (s.autoTimer) window.clearTimeout(s.autoTimer);
    };
  }, [triggerGather]);

  return (
    <section id="sky" className="relative py-24 sm:py-32 px-5 sm:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-xs tracking-[0.26em] uppercase text-[#e6c88a]/80 mb-3">
            Chapter I · Interactive Sky
          </p>
          <h2 className="font-serif text-[clamp(2rem,5vw,3.5rem)] leading-[1.12] font-medium text-[#f6efe2] text-balance">
            The Heart in the Sky{' '}
            <span className="text-[#e5a4b2]" aria-hidden="true">
              &#9829;
            </span>
          </h2>
        </div>

        {/* Interactive night sky container */}
        <div
          ref={containerRef}
          onClick={handleTap}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              triggerGather();
            }
          }}
          aria-label="Interactive night sky. Tap to spawn stars and form a glowing heart."
          className="relative w-full h-[460px] sm:h-[540px] rounded-3xl overflow-hidden border border-[#e6c88a]/18 bg-gradient-to-b from-[#04060d] via-[#070b18] to-[#04060e] cursor-pointer select-none shadow-[0_30px_90px_-30px_rgba(0,0,0,0.85)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e6c88a]"
        >
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

          {/* Text revealed inside the formed heart */}
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none transition-all duration-[1200ms] ease-out ${
              revealed ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-95'
            }`}
          >
            <p className="font-serif italic text-[clamp(1.3rem,3vw,2.05rem)] leading-snug text-[#fff6e6] max-w-[230px] sm:max-w-[300px] drop-shadow-[0_2px_18px_rgba(0,0,0,0.9)] -mt-3 sm:-mt-5">
              &ldquo;You&rsquo;re a special part of my little universe.&rdquo;
            </p>
          </div>

          {/* Quiet interactive prompt before reveal */}
          {tapHint && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center pointer-events-none px-4">
              <p className="text-xs sm:text-[13px] tracking-wide text-[#d5ccc0]/85 inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#e6c88a]" />
                <span>{tapHint}</span>
              </p>
            </div>
          )}

          {/* Replay button once revealed */}
          {revealed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetSky();
              }}
              className="absolute bottom-5 right-5 min-h-[40px] px-4 rounded-full border border-[#e6c88a]/30 bg-[#070b18]/80 hover:border-[#e6c88a]/60 text-xs text-[#f6efe2] inline-flex items-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#e6c88a]" />
              <span>Replay Sky</span>
            </button>
          )}
        </div>

        {/* Emotional line below the heart */}
        <p
          className={`mt-9 text-center font-serif italic text-xl sm:text-2xl text-[#e6dccb] max-w-2xl mx-auto leading-relaxed transition-all duration-[1100ms] ease-out ${
            revealed ? 'opacity-100 translate-y-0' : 'opacity-70 translate-y-1'
          }`}
        >
          Some people are not just memories. They remain a beautiful part of our story.
        </p>
      </div>
    </section>
  );
}
