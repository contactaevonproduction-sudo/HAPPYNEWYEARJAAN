import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface FireworksHandle {
  launchBurst: (xRatio?: number, yRatio?: number, palette?: 'gold' | 'rose' | 'mixed') => void;
  launchHeart: (xRatio?: number, yRatio?: number, scale?: number) => void;
  launchText: (text: string, xRatio?: number, yRatio?: number, color?: string) => void;
  launchSalvo: (count?: number) => void;
  launchGrandFinale: () => void;
  launchConfetti: (count?: number) => void;
  brightenStars: () => void;
  setAmbientRate: (mode: 'calm' | 'celebration' | 'finale') => void;
}

interface Star {
  x: number;
  y: number;
  r: number;
  baseAlpha: number;
  phase: number;
  speed: number;
  tint: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  len: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
  shellType: 'chrys' | 'willow' | 'heart' | 'peony' | 'strobe';
  size: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  size: number;
  twinkle: boolean;
  trail: { x: number; y: number }[];
  isText?: boolean;
  hold?: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  color: string;
  alpha: number;
  sway: number;
}

const PALETTES = {
  gold: ['#fff4d2', '#f7d88b', '#e6c88a', '#d4a353', '#ffedd0'],
  rose: ['#fff0f3', '#f4bac6', '#e5a4b2', '#e07a8f', '#f8d2a8'],
  red: ['#fff1f2', '#fca5a5', '#f43f5e', '#fb7185', '#fde68a'],
  mixed: ['#fff6df', '#f7d88b', '#e6c88a', '#f2b1be', '#e06c85', '#ffffff'],
};

function sampleTextPoints(text: string, width: number, height: number): { x: number; y: number }[] {
  const off = document.createElement('canvas');
  const fontSize = Math.max(
    28,
    Math.min(width < 640 ? 48 : 88, Math.floor((width * 0.84) / Math.max(4, text.length * 0.62)))
  );
  off.width = Math.min(1200, Math.max(360, width));
  off.height = Math.ceil(fontSize * 2.2);
  const ctx = off.getContext('2d');
  if (!ctx) return [];

  ctx.clearRect(0, 0, off.width, off.height);
  ctx.fillStyle = '#ffffff';
  ctx.font = `700 ${fontSize}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, off.width / 2, off.height / 2);

  const img = ctx.getImageData(0, 0, off.width, off.height).data;
  const pts: { x: number; y: number }[] = [];
  const step = width < 640 ? 5 : 6;
  const maxPts = width < 640 ? 320 : 480;

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const idx = (y * off.width + x) * 4 + 3;
      if (img[idx] > 140) {
        pts.push({
          x: (x - off.width / 2) * (height > 0 ? 1 : 1),
          y: y - off.height / 2,
        });
      }
    }
  }

  if (pts.length > maxPts) {
    const ratio = pts.length / maxPts;
    const sampled: { x: number; y: number }[] = [];
    for (let i = 0; i < maxPts; i++) {
      sampled.push(pts[Math.floor(i * ratio)]);
    }
    return sampled;
  }
  return pts;
}

export const CanvasFireworks = forwardRef<FireworksHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    width: number;
    height: number;
    stars: Star[];
    shootingStars: ShootingStar[];
    rockets: Rocket[];
    particles: Particle[];
    confetti: ConfettiPiece[];
    starBoost: number;
    ambientMode: 'calm' | 'celebration' | 'finale';
    timers: number[];
    lastAutoRocket: number;
    lastShootingStar: number;
    lastSpecialText: number;
    reduced: boolean;
  }>({
    width: 1280,
    height: 720,
    stars: [],
    shootingStars: [],
    rockets: [],
    particles: [],
    confetti: [],
    starBoost: 0,
    ambientMode: 'calm',
    timers: [],
    lastAutoRocket: 0,
    lastShootingStar: 0,
    lastSpecialText: 0,
    reduced: false,
  });

  const explodeShell = (
    x: number,
    y: number,
    shellType: Rocket['shellType'],
    baseColor: string,
    size = 1
  ) => {
    const s = stateRef.current;
    const isMobile = s.width < 640;

    if (shellType === 'heart') {
      const count = isMobile ? 74 : 110;
      const scale = (isMobile ? 5.2 : 7.6) * size;
      const colors = ['#ffd7e0', '#f0a6b8', '#e6c88a', '#fb7185', '#fff4d9'];
      for (let i = 0; i < count; i++) {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        const speedJitter = 0.92 + Math.random() * 0.14;
        const vx = (hx / 16) * scale * speedJitter;
        const vy = (hy / 16) * scale * speedJitter;
        s.particles.push({
          x,
          y,
          vx,
          vy,
          color: colors[i % colors.length],
          alpha: 1,
          decay: 0.0085 + Math.random() * 0.004,
          gravity: 0.025,
          drag: 0.972,
          size: 2.1 + Math.random() * 1.4,
          twinkle: true,
          trail: [],
          hold: 16,
        });
      }
      // Warm glowing heart core burst
      for (let i = 0; i < (isMobile ? 16 : 24); i++) {
        const angle = Math.random() * Math.PI * 2;
        const sp = 0.6 + Math.random() * 2.2;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * sp,
          vy: Math.sin(angle) * sp,
          color: '#fff6e0',
          alpha: 0.95,
          decay: 0.015 + Math.random() * 0.01,
          gravity: 0.02,
          drag: 0.96,
          size: 1.5 + Math.random() * 1.1,
          twinkle: true,
          trail: [],
        });
      }
      return;
    }

    const palette =
      shellType === 'willow'
        ? PALETTES.gold
        : shellType === 'strobe'
          ? ['#fffdf7', '#f8dfa4', '#f2b1be']
          : baseColor === 'rose'
            ? PALETTES.rose
            : PALETTES.mixed;

    const count = Math.floor(
      (isMobile ? 54 : 88) * size * (shellType === 'willow' ? 0.9 : 1)
    );

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const baseSpd =
        shellType === 'peony'
          ? 2.2 + Math.random() * 3.8
          : shellType === 'willow'
            ? 1.5 + Math.random() * 3.4
            : 1.8 + Math.random() * 4.5;
      const speed = baseSpd * size;
      s.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay:
          shellType === 'willow'
            ? 0.0065 + Math.random() * 0.004
            : 0.01 + Math.random() * 0.009,
        gravity: shellType === 'willow' ? 0.068 : 0.044,
        drag: shellType === 'willow' ? 0.98 : 0.968,
        size: shellType === 'willow' ? 1.8 + Math.random() * 1.1 : 1.7 + Math.random() * 1.6,
        twinkle: shellType === 'strobe' || Math.random() > 0.65,
        trail: [],
      });
    }

    // Secondary golden inner ring on larger shells
    if (size >= 1.05 && shellType !== 'willow') {
      const inner = Math.floor(count * 0.35);
      for (let i = 0; i < inner; i++) {
        const angle = (Math.PI * 2 * i) / inner + Math.random() * 0.2;
        const speed = (1.1 + Math.random() * 1.5) * size;
        s.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: '#fff4d2',
          alpha: 0.95,
          decay: 0.016 + Math.random() * 0.008,
          gravity: 0.035,
          drag: 0.965,
          size: 1.4,
          twinkle: true,
          trail: [],
        });
      }
    }
  };

  const spawnTextFirework = (text: string, xRatio = 0.5, yRatio = 0.34, color = '#f7d88b') => {
    const s = stateRef.current;
    if (s.reduced) return;
    const pts = sampleTextPoints(text, s.width, s.height);
    const cx = s.width * xRatio;
    const cy = s.height * yRatio;
    const accentColors = [color, '#fff6df', '#f2b1be', '#e6c88a'];

    pts.forEach((pt, idx) => {
      s.particles.push({
        x: cx + pt.x + (Math.random() - 0.5) * 1.4,
        y: cy + pt.y + (Math.random() - 0.5) * 1.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        color: accentColors[idx % accentColors.length],
        alpha: 1,
        decay: 0.0046 + Math.random() * 0.0028,
        gravity: 0.009,
        drag: 0.986,
        size: s.width < 640 ? 1.85 : 2.25,
        twinkle: true,
        trail: [],
        isText: true,
        hold: 48,
      });
    });
  };

  const spawnRocket = (
    xRatio?: number,
    targetYRatio?: number,
    shellType?: Rocket['shellType'],
    paletteKey?: string,
    size = 1
  ) => {
    const s = stateRef.current;
    if (s.reduced) return;
    const x = s.width * (xRatio ?? 0.14 + Math.random() * 0.72);
    const targetY = s.height * (targetYRatio ?? 0.16 + Math.random() * 0.32);
    const distance = Math.max(120, s.height - targetY);
    const vy = -Math.sqrt(2 * 0.16 * distance) * (0.94 + Math.random() * 0.1);
    const types: Rocket['shellType'][] = ['chrys', 'willow', 'peony', 'strobe', 'heart'];
    const chosenType = shellType ?? (Math.random() < 0.16 ? 'heart' : types[Math.floor(Math.random() * 4)]);
    const color =
      paletteKey ?? (Math.random() < 0.5 ? 'gold' : Math.random() < 0.7 ? 'rose' : 'mixed');

    s.rockets.push({
      x,
      y: s.height + 8,
      vx: (Math.random() - 0.5) * 1.4,
      vy,
      targetY,
      color,
      trail: [],
      shellType: chosenType,
      size,
    });
  };

  const spawnConfetti = (count = 85) => {
    const s = stateRef.current;
    if (s.reduced) return;
    const colors = ['#f7d88b', '#e6c88a', '#f4bac6', '#fff6e0', '#d4a353', '#e5a4b2'];
    for (let i = 0; i < count; i++) {
      s.confetti.push({
        x: Math.random() * s.width,
        y: -20 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 1.8 + Math.random() * 2.9,
        w: 5 + Math.random() * 6,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        color: colors[i % colors.length],
        alpha: 0.95,
        sway: Math.random() * Math.PI * 2,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    launchBurst(xRatio = 0.5, yRatio = 0.32, palette = 'mixed') {
      const s = stateRef.current;
      explodeShell(s.width * xRatio, s.height * yRatio, 'chrys', palette, 1.15);
    },
    launchHeart(xRatio = 0.5, yRatio = 0.34, scale = 1.15) {
      const s = stateRef.current;
      explodeShell(s.width * xRatio, s.height * yRatio, 'heart', 'rose', scale);
    },
    launchText(text: string, xRatio = 0.5, yRatio = 0.34, color = '#f7d88b') {
      spawnTextFirework(text, xRatio, yRatio, color);
    },
    launchSalvo(count = 5) {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const id = window.setTimeout(() => {
          const xPos = 0.18 + (i / Math.max(1, count - 1)) * 0.64;
          spawnRocket(
            xPos + (Math.random() - 0.5) * 0.08,
            0.2 + Math.random() * 0.2,
            i === Math.floor(count / 2) ? 'heart' : undefined,
            i % 2 === 0 ? 'gold' : 'rose',
            1.15
          );
        }, i * 260);
        s.timers.push(id);
      }
    },
    launchGrandFinale() {
      const s = stateRef.current;
      s.starBoost = 1;
      spawnConfetti(110);

      // Wave 1: golden fan rockets
      [0.15, 0.32, 0.5, 0.68, 0.85].forEach((x, i) => {
        s.timers.push(
          window.setTimeout(() => {
            spawnRocket(x, 0.22 + (i % 2) * 0.08, i === 2 ? 'willow' : 'chrys', 'gold', 1.25);
          }, i * 190)
        );
      });

      // Wave 2: giant glowing heart center
      s.timers.push(
        window.setTimeout(() => {
          explodeShell(s.width * 0.5, s.height * 0.3, 'heart', 'rose', 1.55);
          spawnRocket(0.2, 0.26, 'peony', 'rose', 1.15);
          spawnRocket(0.8, 0.26, 'peony', 'rose', 1.15);
        }, 1250)
      );

      // Wave 3: HAPPY NEW YEAR in fireworks
      s.timers.push(
        window.setTimeout(() => {
          spawnTextFirework('HAPPY NEW YEAR', 0.5, 0.31, '#f7d88b');
          spawnRocket(0.16, 0.18, 'willow', 'gold', 1.0);
          spawnRocket(0.84, 0.18, 'willow', 'gold', 1.0);
        }, 2600)
      );

      // Wave 4: SHUNAAA PAKHIIII in fireworks
      s.timers.push(
        window.setTimeout(() => {
          spawnTextFirework('SHUNAAA PAKHIIII', 0.5, 0.43, '#f4bac6');
          explodeShell(s.width * 0.25, s.height * 0.25, 'heart', 'rose', 1.05);
          explodeShell(s.width * 0.75, s.height * 0.25, 'heart', 'rose', 1.05);
          spawnConfetti(80);
        }, 4200)
      );

      // Wave 5: closing golden willow shimmer
      s.timers.push(
        window.setTimeout(() => {
          explodeShell(s.width * 0.5, s.height * 0.28, 'willow', 'gold', 1.45);
          explodeShell(s.width * 0.32, s.height * 0.36, 'strobe', 'gold', 1.1);
          explodeShell(s.width * 0.68, s.height * 0.36, 'strobe', 'rose', 1.1);
        }, 5900)
      );
    },
    launchConfetti(count = 75) {
      spawnConfetti(count);
    },
    brightenStars() {
      stateRef.current.starBoost = 1;
    },
    setAmbientRate(mode) {
      stateRef.current.ambientMode = mode;
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    s.reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const initStars = () => {
      const count = s.width < 640 ? 115 : 210;
      const tints = ['#fff9ed', '#e6c88a', '#f7d6df', '#dbeafe'];
      s.stars = Array.from({ length: count }, () => ({
        x: Math.random() * s.width,
        y: Math.random() * s.height,
        r: 0.45 + Math.random() * 1.45,
        baseAlpha: 0.22 + Math.random() * 0.62,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.022,
        tint: tints[Math.floor(Math.random() * tints.length)],
      }));
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      s.width = window.innerWidth;
      s.height = window.innerHeight;
      canvas.width = Math.floor(s.width * dpr);
      canvas.height = Math.floor(s.height * dpr);
      canvas.style.width = `${s.width}px`;
      canvas.style.height = `${s.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;

    const render = (now: number) => {
      // Soft transparent clear with subtle trail persistence for fireworks
      ctx.clearRect(0, 0, s.width, s.height);

      // Slowly decay star boost after intro reveal
      if (s.starBoost > 0) {
        s.starBoost = Math.max(0, s.starBoost - 0.008);
      }

      // Draw twinkling starfield
      for (let i = 0; i < s.stars.length; i++) {
        const star = s.stars[i];
        star.phase += s.reduced ? 0 : star.speed;
        const twinkle = 0.55 + 0.45 * Math.sin(star.phase);
        const alpha = Math.min(1, star.baseAlpha * twinkle + s.starBoost * 0.35);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.tint;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r + s.starBoost * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!s.reduced) {
        // Periodic shooting stars
        if (now - s.lastShootingStar > 5600 + Math.random() * 4500) {
          s.lastShootingStar = now;
          s.shootingStars.push({
            x: Math.random() * s.width * 0.75,
            y: Math.random() * s.height * 0.32,
            vx: 6.5 + Math.random() * 3.5,
            vy: 2.6 + Math.random() * 2.0,
            len: 90 + Math.random() * 70,
            alpha: 0.9,
            life: 0,
            maxLife: 44 + Math.random() * 24,
          });
        }

        // Update & draw shooting stars
        for (let i = s.shootingStars.length - 1; i >= 0; i--) {
          const sh = s.shootingStars[i];
          sh.x += sh.vx;
          sh.y += sh.vy;
          sh.life += 1;
          const progress = sh.life / sh.maxLife;
          const alpha = (1 - progress) * sh.alpha;

          const grad = ctx.createLinearGradient(
            sh.x,
            sh.y,
            sh.x - sh.vx * (sh.len / 8),
            sh.y - sh.vy * (sh.len / 8)
          );
          grad.addColorStop(0, `rgba(255, 245, 220, ${alpha})`);
          grad.addColorStop(1, 'rgba(255, 245, 220, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(sh.x, sh.y);
          ctx.lineTo(sh.x - sh.vx * (sh.len / 8), sh.y - sh.vy * (sh.len / 8));
          ctx.stroke();

          if (sh.life >= sh.maxLife) {
            s.shootingStars.splice(i, 1);
          }
        }

        // Ambient rockets depending on mode
        const autoInterval =
          s.ambientMode === 'finale' ? 1100 : s.ambientMode === 'celebration' ? 1700 : 4200;
        if (now - s.lastAutoRocket > autoInterval && s.particles.length < 750) {
          s.lastAutoRocket = now;
          spawnRocket(
            undefined,
            undefined,
            undefined,
            undefined,
            s.ambientMode === 'calm' ? 0.92 : 1.1
          );
        }

        // Periodic subtle "SHUNAAA" firework during celebration
        if (
          (s.ambientMode === 'celebration' || s.ambientMode === 'finale') &&
          now - s.lastSpecialText > 16000
        ) {
          s.lastSpecialText = now;
          spawnTextFirework('SHUNAAA', 0.5, 0.28, '#f7d88b');
        }
      }

      // Update & draw upward rockets
      for (let i = s.rockets.length - 1; i >= 0; i--) {
        const r = s.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();

        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.16;

        // Draw ember trail
        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const a = (t / r.trail.length) * 0.65;
          ctx.fillStyle = `rgba(255, 224, 150, ${a})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, (t / r.trail.length) * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Bright rocket head
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.3, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= -0.4 || r.y <= r.targetY) {
          explodeShell(r.x, r.y, r.shellType, r.color, r.size);
          s.rockets.splice(i, 1);
        }
      }

      // Update & draw firework particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        if (!p.isText) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 5) p.trail.shift();
        }

        if (p.hold && p.hold > 0) {
          p.hold -= 1;
          p.vx *= 0.96;
          p.vy *= 0.96;
        } else {
          p.vx *= p.drag;
          p.vy *= p.drag;
          p.vy += p.gravity;
          p.alpha -= p.decay;
        }

        p.x += p.vx;
        p.y += p.vy;

        if (p.alpha <= 0.01) {
          s.particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.65 + Math.random() * 0.35 : 1;
        const finalAlpha = Math.max(0, Math.min(1, p.alpha * flicker));

        if (!p.isText && p.trail.length > 1) {
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = finalAlpha * 0.32;
          ctx.lineWidth = Math.max(0.8, p.size * 0.6);
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.stroke();
        }

        ctx.globalAlpha = finalAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.size > 1.9 && finalAlpha > 0.45) {
          ctx.globalAlpha = finalAlpha * 0.22;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // Update & draw golden confetti
      for (let i = s.confetti.length - 1; i >= 0; i--) {
        const c = s.confetti[i];
        c.sway += 0.05;
        c.x += c.vx + Math.sin(c.sway) * 0.65;
        c.y += c.vy;
        c.rot += c.vRot;
        if (c.y > s.height + 30) {
          s.confetti.splice(i, 1);
          continue;
        }
        if (c.y > s.height * 0.78) {
          c.alpha -= 0.015;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      s.timers.forEach((id) => window.clearTimeout(id));
      s.timers = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none"
    />
  );
});

CanvasFireworks.displayName = 'CanvasFireworks';
