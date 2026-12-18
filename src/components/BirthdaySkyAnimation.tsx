import React, { useEffect, useRef } from 'react';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  decay: number;
  twinkle: number;
}

interface Dust {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  color: string;
}

const PALETTE = ['#FFD93D', '#FFD1DC', '#FF6B8B', '#FFF3B0', '#A78BFA', '#4ECDC4', '#FFFFFF'];

const FLOATING_BALLOONS: Array<{
  left: string;
  color: string;
  size: number;
  dur: string;
  delay: string;
  sway: string;
  op: number;
}> = [
  { left: '5%', color: '#FF6B8B', size: 46, dur: '13s', delay: '-2s', sway: '18px', op: 0.65 },
  { left: '14%', color: '#FFD93D', size: 34, dur: '16s', delay: '-9s', sway: '-14px', op: 0.52 },
  { left: '24%', color: '#A78BFA', size: 28, dur: '18s', delay: '-5s', sway: '12px', op: 0.36 },
  { left: '76%', color: '#4ECDC4', size: 30, dur: '17s', delay: '-11s', sway: '-15px', op: 0.38 },
  { left: '84%', color: '#FFD1DC', size: 38, dur: '14s', delay: '-4s', sway: '16px', op: 0.58 },
  { left: '92%', color: '#E91E63', size: 48, dur: '12.5s', delay: '-7.5s', sway: '-20px', op: 0.68 },
];

const BUNTING_COLORS = ['#FF6B8B', '#FFD93D', '#FFD1DC', '#A78BFA', '#4ECDC4', '#FF6B8B', '#FFD93D', '#FFD1DC', '#A78BFA', '#4ECDC4'];

interface BirthdaySkyAnimationProps {
  intensity?: 'reveal' | 'finale';
  showBunting?: boolean;
}

/**
 * Celebratory night-sky canvas fireworks, golden dust motes, drifting pastel
 * edge balloons, and optional swaying paper bunting for the Happy Birthday screens.
 * Respects prefers-reduced-motion automatically.
 */
export function BirthdaySkyAnimation({
  intensity = 'reveal',
  showBunting = false,
}: BirthdaySkyAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const dustCount = intensity === 'reveal' ? 38 : 24;
    const dust: Dust[] = Array.from({ length: dustCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.9 + Math.random() * 1.9,
      vy: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.4 ? '#FFF3B0' : '#FFD1DC',
    }));

    if (reduced) {
      ctx.clearRect(0, 0, width, height);
      for (const d of dust) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.color;
        ctx.globalAlpha = 0.55;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      return () => window.removeEventListener('resize', resize);
    }

    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const spawnBurst = (bx: number, by: number, primary: string) => {
      const count = intensity === 'reveal' ? 34 : 24;
      const secondary = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
        const ring = i % 3 === 0 ? 0.58 : 1;
        const speed = (68 + Math.random() * 115) * ring;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 4 === 0 ? '#FFFFFF' : i % 2 === 0 ? primary : secondary,
          size: 1.5 + Math.random() * 2.1,
          life: 1,
          decay: 0.52 + Math.random() * 0.34,
          twinkle: Math.random() * Math.PI * 2,
        });
      }
    };

    const launchRocket = (preferredSide?: 'left' | 'right') => {
      const isLeft = preferredSide ? preferredSide === 'left' : Math.random() < 0.5;
      // Keep fireworks slightly away from the dead-center text column on wide screens
      const x =
        width > 640
          ? isLeft
            ? width * (0.1 + Math.random() * 0.24)
            : width * (0.66 + Math.random() * 0.24)
          : width * (0.14 + Math.random() * 0.72);
      const targetY = height * (0.14 + Math.random() * 0.3);
      rockets.push({
        x,
        y: height + 10,
        vx: (Math.random() - 0.5) * 28,
        vy: -(460 + Math.random() * 170),
        targetY,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        trail: [],
      });
    };

    // Immediate opening pair for delight
    if (intensity === 'reveal') {
      spawnBurst(width * (width > 640 ? 0.22 : 0.24), height * 0.25, '#FFD93D');
      spawnBurst(width * (width > 640 ? 0.78 : 0.76), height * 0.22, '#FF6B8B');
    }

    let launchCooldown = intensity === 'reveal' ? 0.7 : 1.4;
    let rafId = 0;
    let last = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, width, height);

      // Gentle rising golden dust
      for (const d of dust) {
        d.y -= d.vy * dt;
        d.phase += dt * 1.9;
        if (d.y < -10) {
          d.y = height + 10;
          d.x = Math.random() * width;
        }
        const alpha = 0.22 + (Math.sin(d.phase) * 0.5 + 0.5) * 0.52;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = d.color;
        ctx.beginPath();
        ctx.arc(d.x + Math.sin(d.phase * 0.7) * 6, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Schedule new fireworks
      launchCooldown -= dt;
      if (launchCooldown <= 0) {
        launchRocket();
        launchCooldown =
          intensity === 'reveal' ? 0.95 + Math.random() * 0.95 : 1.85 + Math.random() * 1.5;
      }

      // Update rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 175 * dt;

        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          ctx.globalAlpha = ((t + 1) / r.trail.length) * 0.6;
          ctx.fillStyle = '#FFF3B0';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }

        if (r.y <= r.targetY || r.vy >= -40) {
          spawnBurst(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Update sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= Math.pow(0.28, dt);
        s.vy *= Math.pow(0.28, dt);
        s.vy += 86 * dt;
        s.life -= s.decay * dt;
        s.twinkle += dt * 16;

        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const flicker = s.life < 0.45 ? 0.5 + 0.5 * Math.sin(s.twinkle) : 1;
        ctx.globalAlpha = Math.max(0, s.life * flicker * 0.92);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.45 + s.life * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [intensity]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Warm radiant halo behind center text */}
      <div
        className="om-glow-pulse absolute top-1/2 left-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[520px] sm:w-[520px]"
        style={{
          background:
            intensity === 'reveal'
              ? 'radial-gradient(circle, rgba(233,30,99,0.28) 0%, rgba(255,217,61,0.12) 38%, rgba(26,26,46,0) 70%)'
              : 'radial-gradient(circle, rgba(233,30,99,0.2) 0%, rgba(255,209,220,0.08) 42%, rgba(26,26,46,0) 70%)',
        }}
      />

      {/* Slow-rotating delicate golden halo ring */}
      {intensity === 'reveal' && (
        <svg
          viewBox="0 0 360 360"
          className="om-spin-slow absolute top-1/2 left-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 opacity-30 sm:h-[460px] sm:w-[460px]"
        >
          <circle
            cx="180"
            cy="180"
            r="164"
            fill="none"
            stroke="#FFD93D"
            strokeWidth="1"
            strokeDasharray="3 14"
          />
          <circle
            cx="180"
            cy="180"
            r="138"
            fill="none"
            stroke="#FFD1DC"
            strokeWidth="0.9"
            strokeDasharray="1 18"
            strokeLinecap="round"
          />
        </svg>
      )}

      {/* Fireworks & floating golden dust canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Drifting pastel balloons framing the edges */}
      {FLOATING_BALLOONS.map((b, i) => (
        <svg
          key={i}
          viewBox="0 0 48 76"
          width={b.size}
          height={Math.round(b.size * 1.58)}
          className="om-balloon-rise absolute bottom-0"
          style={
            {
              left: b.left,
              '--br-dur': b.dur,
              '--br-delay': b.delay,
              '--br-sway': b.sway,
              '--br-op': intensity === 'reveal' ? b.op : b.op * 0.6,
              '--br-a': i % 2 === 0 ? '-5deg' : '5deg',
              '--br-b': i % 2 === 0 ? '6deg' : '-6deg',
            } as React.CSSProperties
          }
        >
          <path d="M24 50 Q21 62 26 74" fill="none" stroke="#FFD1DC" strokeOpacity="0.45" strokeWidth="1.2" />
          <polygon points="21,48 27,48 24,52" fill={b.color} />
          <ellipse cx="24" cy="25" rx="19" ry="23" fill={b.color} />
          <ellipse cx="17" cy="17" rx="4.2" ry="7.8" fill="#FFFFFF" opacity="0.32" transform="rotate(-18 17 17)" />
        </svg>
      ))}

      {/* Gentle swaying paper bunting garland across top of the reveal screen */}
      {showBunting && (
        <svg
          viewBox="0 0 1200 110"
          preserveAspectRatio="none"
          className="om-bunting-sway absolute top-[46px] left-0 h-[62px] w-full opacity-90 sm:top-[50px] sm:h-[82px]"
        >
          <path
            d="M-20 8 Q600 96 1220 8"
            fill="none"
            stroke="#FFD1DC"
            strokeOpacity="0.55"
            strokeWidth="2"
          />
          {BUNTING_COLORS.map((color, i) => {
            const t1 = (i + 0.55) / (BUNTING_COLORS.length + 0.6);
            const t2 = (i + 1.25) / (BUNTING_COLORS.length + 0.6);
            const tm = (t1 + t2) / 2;
            const qy = (t: number) => (1 - t) * (1 - t) * 8 + 2 * (1 - t) * t * 96 + t * t * 8;
            const qx = (t: number) => -20 + t * 1240;
            const x1 = qx(t1);
            const y1 = qy(t1);
            const x2 = qx(t2);
            const y2 = qy(t2);
            const xm = qx(tm);
            const ym = qy(tm) + 40;
            return (
              <polygon
                key={i}
                points={`${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${xm.toFixed(1)},${ym.toFixed(1)}`}
                fill={color}
                opacity="0.92"
              />
            );
          })}
        </svg>
      )}
    </div>
  );
}
