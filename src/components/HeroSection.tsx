import React, { useCallback, useEffect, useRef, useState } from 'react';
import { HeroPhonePreview } from './OccasionArtwork';
import { useRouter } from '../lib/router';

interface HeartParticle {
  id: number;
  dx: number;
  dy: number;
  rot: number;
  delay: number;
}

interface HeroSectionProps {
  name: string;
  onNameChange: (val: string) => void;
}

export function HeroSection({ name, onNameChange }: HeroSectionProps) {
  const { navigate } = useRouter();
  const [flipped, setFlipped] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [writeKey, setWriteKey] = useState(0);
  const [hearts, setHearts] = useState<HeartParticle[]>([]);

  // Spring physics refs for the hanging gift tag
  const tagRef = useRef<HTMLDivElement | null>(null);
  const stringRef = useRef<HTMLSpanElement | null>(null);
  const angleRef = useRef(-4);
  const angVelRef = useRef(0);
  const stretchRef = useRef(0);
  const stretchVelRef = useRef(0);
  const liveRef = useRef(false);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const baseStrLenRef = useRef<number>(72);
  const dragRef = useRef<{
    id: number;
    px: number;
    py: number;
    x0: number;
    y0: number;
    moved: number;
    t: number;
    grab: number;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const swingDirRef = useRef(1);
  const heartTimerRef = useRef<number | null>(null);

  const reducedMotion = useCallback(() => {
    return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const spawnHearts = useCallback(() => {
    if (reducedMotion()) return;
    const baseId = Date.now() + Math.random();
    const batch: HeartParticle[] = Array.from({ length: 7 }, (_, i) => {
      const rad = ((-155 + i * 21.5) * Math.PI) / 180;
      const dist = 56 + Math.random() * 44;
      return {
        id: baseId + i,
        dx: Math.cos(rad) * dist,
        dy: Math.sin(rad) * dist - 14,
        rot: Math.round(Math.random() * 70 - 35),
        delay: i * 42,
      };
    });
    setHearts((prev) => [...prev.slice(-14), ...batch]);
    window.setTimeout(() => {
      setHearts((prev) => prev.filter((h) => !batch.some((b) => b.id === h.id)));
    }, 1450);
  }, [reducedMotion]);

  const applyTransform = useCallback(() => {
    if (tagRef.current && liveRef.current) {
      tagRef.current.style.transform = `rotate(${angleRef.current.toFixed(2)}deg)`;
    }
    if (stringRef.current && liveRef.current) {
      const h = Math.max(24, baseStrLenRef.current + stretchRef.current);
      stringRef.current.style.height = `${h.toFixed(1)}px`;
    }
  }, []);

  const ensureLive = useCallback(() => {
    if (!liveRef.current && tagRef.current) {
      liveRef.current = true;
      tagRef.current.classList.remove('om-swing-intro');
      if (stringRef.current) {
        baseStrLenRef.current = stringRef.current.getBoundingClientRect().height || 72;
      }
      applyTransform();
    }
  }, [applyTransform]);

  const stepPhysics = useCallback(
    (now: number) => {
      rafRef.current = 0;
      const dt = lastTimeRef.current ? Math.min(0.033, (now - lastTimeRef.current) / 1000) : 0.016;
      lastTimeRef.current = now;

      if (!dragRef.current && liveRef.current) {
        const restAngle = -4;
        const kAng = 62;
        const dAng = 5.2;
        const kStr = 135;
        const dStr = 12;

        angVelRef.current += (-kAng * (angleRef.current - restAngle) - dAng * angVelRef.current) * dt;
        angleRef.current += angVelRef.current * dt;

        stretchVelRef.current += (-kStr * stretchRef.current - dStr * stretchVelRef.current) * dt;
        stretchRef.current += stretchVelRef.current * dt;
        stretchRef.current = Math.max(
          -baseStrLenRef.current * 0.4,
          Math.min(baseStrLenRef.current * 1.4, stretchRef.current),
        );
      }

      applyTransform();

      const moving =
        Boolean(dragRef.current) ||
        Math.abs(stretchRef.current) > 0.08 ||
        Math.abs(stretchVelRef.current) > 0.3 ||
        Math.abs(angleRef.current - -4) > 0.08 ||
        Math.abs(angVelRef.current) > 0.3;

      if (moving) {
        rafRef.current = requestAnimationFrame(stepPhysics);
      } else {
        lastTimeRef.current = 0;
        stretchRef.current = 0;
        applyTransform();
      }
    },
    [applyTransform],
  );

  const nudgeTag = useCallback(
    (angImpulse: number, strImpulse: number) => {
      if (reducedMotion()) return;
      ensureLive();
      angVelRef.current += angImpulse;
      stretchVelRef.current += strImpulse;
      if (!rafRef.current) {
        lastTimeRef.current = 0;
        rafRef.current = requestAnimationFrame(stepPhysics);
      }
    },
    [ensureLive, reducedMotion, stepPhysics],
  );

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
    };
  }, []);

  const toggleFlip = useCallback(() => {
    setHasInteracted(true);
    setFlipped((prev) => {
      const next = !prev;
      nudgeTag(next ? 160 : -160, 220);
      if (next) spawnHearts();
      return next;
    });
  }, [nudgeTag, spawnHearts]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion() || !tagRef.current) return;
    ensureLive();
    const rect = tagRef.current.getBoundingClientRect();
    const px = rect.left + rect.width / 2;
    const py = rect.top + 6;
    const dist = Math.hypot(e.clientX - px, e.clientY - py);
    dragRef.current = {
      id: e.pointerId,
      px,
      py,
      x0: e.clientX,
      y0: e.clientY,
      moved: 0,
      t: performance.now(),
      grab: dist - stretchRef.current,
    };
    angVelRef.current = 0;
    stretchVelRef.current = 0;
    if (!rafRef.current) rafRef.current = requestAnimationFrame(stepPhysics);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0));
    if (d.moved < 6) return;
    setHasInteracted(true);

    const now = performance.now();
    const dt = Math.max(0.008, (now - d.t) / 1000);
    const dx = e.clientX - d.px;
    const dy = Math.max(16, e.clientY - d.py);
    const targetAng = Math.max(-55, Math.min(55, (-Math.atan2(dx, dy) * 180) / Math.PI));
    const targetStr = Math.max(
      -baseStrLenRef.current * 0.4,
      Math.min(baseStrLenRef.current * 1.4, Math.hypot(dx, e.clientY - d.py) - d.grab),
    );
    const nextAng = angleRef.current + (targetAng - angleRef.current) * 0.6;
    const nextStr = stretchRef.current + (targetStr - stretchRef.current) * 0.6;
    angVelRef.current = (nextAng - angleRef.current) / dt;
    stretchVelRef.current = (nextStr - stretchRef.current) / dt;
    angleRef.current = nextAng;
    stretchRef.current = nextStr;
    d.t = now;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || e.pointerId !== d.id) return;
    if (d.moved >= 6) {
      suppressClickRef.current = true;
      angVelRef.current = Math.max(-460, Math.min(460, angVelRef.current));
      stretchVelRef.current = Math.max(-720, Math.min(720, stretchVelRef.current));
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 280);
    }
    dragRef.current = null;
    if (!rafRef.current) rafRef.current = requestAnimationFrame(stepPhysics);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.slice(0, 28);
    onNameChange(val);
    setWriteKey((k) => k + 1);
    setHasInteracted(true);
    if (flipped) setFlipped(false);
    swingDirRef.current = -swingDirRef.current;
    nudgeTag(swingDirRef.current * (88 + Math.random() * 40), 105);
    if (heartTimerRef.current) window.clearTimeout(heartTimerRef.current);
    if (val.trim()) {
      heartTimerRef.current = window.setTimeout(() => spawnHearts(), 700);
    }
  };

  const handleStart = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = name.trim();
    navigate(trimmed ? `/birthday?name=${encodeURIComponent(trimmed)}` : '/birthday');
  };

  const displayName = name.trim() || 'Ananya';
  const nameSizeClass =
    displayName.length > 11
      ? 'text-[22px] md:text-[26px]'
      : displayName.length > 8
        ? 'text-[26px] md:text-[32px]'
        : 'text-[30px] md:text-[40px] xl:text-[44px]';

  return (
    <section className="relative overflow-hidden bg-[#FFF9FB] px-5 pt-4 pb-12 md:px-12 md:pt-10 md:pb-20 2xl:px-14 2xl:py-24">
      <div className="mx-auto grid max-w-[1080px] items-center gap-4 md:grid-cols-2 md:gap-10 xl:max-w-[1240px] 2xl:max-w-[1360px]">
        {/* Art stage (hanging tag + tilted phone) — top on mobile, right on desktop */}
        <div className="relative h-[340px] md:order-2 md:h-[510px] xl:h-[550px]">
          {/* Hanging Gift Tag */}
          <div
            ref={tagRef}
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Gift tag back. Tap to turn back.' : `Gift tag for ${displayName}. Drag or tap to flip.`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && !dragRef.current) nudgeTag(48, 70);
            }}
            onClick={() => {
              if (suppressClickRef.current) return;
              toggleFlip();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleFlip();
              }
            }}
            className="om-swing-intro absolute top-0 left-[6%] z-20 w-[160px] origin-top cursor-grab touch-pan-y select-none active:cursor-grabbing md:left-[6%] md:w-[200px] xl:w-[216px]"
          >
            <span
              aria-hidden="true"
              className="mx-auto -mb-px block h-3 w-3 rounded-full bg-[#1A1A2E] shadow-sm"
            />
            <span
              ref={stringRef}
              aria-hidden="true"
              className="mx-auto block h-[54px] w-[1.5px] bg-[#B9937A] md:h-[88px]"
            />
            <div
              className="relative"
              style={{
                perspective: '700px',
                filter: 'drop-shadow(0 10px 14px rgb(194 24 91 / 0.22))',
              }}
            >
              <div className={`om-tag-card relative ${flipped ? 'is-flipped' : ''}`}>
                {/* Front */}
                <div className="om-tag-face om-paper om-tag-shape relative px-3.5 pt-9 pb-4 text-center">
                  <span className="block font-sans text-[10px] font-semibold tracking-[0.24em] text-[#666685] uppercase">
                    for
                  </span>
                  <span
                    key={writeKey}
                    className={`om-write my-1.5 block font-hand leading-[1.15] font-medium break-words text-[#C2185B] ${nameSizeClass}`}
                  >
                    {displayName}
                  </span>
                  <span className="block border-t-[1.5px] border-dashed border-[#F0C8D4] pt-2 font-hand text-[13px] font-medium text-[#4A4A6A]">
                    with love, Rahul
                  </span>
                </div>

                {/* Back */}
                <div className="om-tag-face om-tag-back om-paper om-tag-shape absolute inset-0 flex flex-col justify-between px-3.5 pt-8 pb-3.5 text-center">
                  <span className="block font-sans text-[10px] font-semibold tracking-[0.2em] text-[#666685] uppercase">
                    shh, inside
                  </span>
                  <span className="my-1 block font-hand text-[13.5px] leading-[1.45] font-medium text-[#1A1A2E] md:text-[15px]">
                    a bow to pull
                    <br />
                    a cake to cut
                    <br />
                    your letter
                  </span>
                  <span className="block border-t-[1.5px] border-dashed border-[#F0C8D4] pt-1.5 font-sans text-[11px] font-medium text-[#666685]">
                    tap to turn back
                  </span>
                </div>
              </div>

              {/* Floating hearts burst */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[45%] left-1/2 z-30"
              >
                {hearts.map((h) => (
                  <svg
                    key={h.id}
                    viewBox="0 0 20 20"
                    className="om-heart-particle absolute h-4 w-4 fill-[#E91E63]"
                    style={
                      {
                        '--hx': `${h.dx.toFixed(1)}px`,
                        '--hy': `${h.dy.toFixed(1)}px`,
                        '--hr': `${h.rot}deg`,
                        animationDelay: `${h.delay}ms`,
                      } as React.CSSProperties
                    }
                  >
                    <path d="M10 17s-6.5-3.9-7.5-8C1.7 5.8 4.4 3.5 7 4.4c1.3.4 2.3 1.4 3 2.5.7-1.1 1.7-2.1 3-2.5 2.6-.9 5.3 1.4 4.5 4.6-1 4.1-7.5 8-7.5 8Z" />
                  </svg>
                ))}
              </div>
            </div>
          </div>

          {/* Handwritten drag/flip hint */}
          <p
            aria-hidden="true"
            className={`pointer-events-none absolute top-[256px] left-[4%] z-10 flex items-center gap-1.5 font-hand text-[14px] font-medium text-[#C2185B] transition-opacity duration-500 md:top-[325px] md:text-[15px] ${
              hasInteracted ? 'opacity-0' : 'opacity-100'
            }`}
          >
            <svg viewBox="0 0 32 32" className="h-6 w-6 shrink-0" fill="none" stroke="#C2185B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 24c4-8 10-13 18-16" />
              <path d="M18 6l7 2-3 6" />
            </svg>
            <span>drag me, or tap to flip</span>
          </p>

          {/* Tilted preview phone */}
          <div
            className="absolute top-[28px] right-[4%] z-10 w-[148px] rotate-[5deg] overflow-hidden rounded-[22px] border-[5px] border-[#1A1A2E] bg-[#1A1A2E] md:top-[42px] md:right-[4%] md:w-[220px] md:rounded-[30px] md:border-[7px] xl:w-[240px]"
            style={{ boxShadow: '0 22px 34px -16px rgb(26 26 46 / 0.45)' }}
          >
            <HeroPhonePreview name={displayName} />
          </div>
        </div>

        {/* Left column: Headline, name input, stamp, CTA */}
        <div className="md:order-1">
          <h1 className="font-display text-[40px] leading-[1.06] font-normal tracking-[-0.015em] text-balance text-[#1A1A2E] sm:text-[50px] md:text-[62px] xl:text-[68px]">
            Who is it for?
          </h1>

          <form onSubmit={handleStart} className="mt-4">
            <label htmlFor="hero-recipient-name" className="block max-w-[360px]">
              <span className="block font-sans text-[11px] font-semibold tracking-[0.14em] text-[#666685] uppercase">
                Their name
              </span>
              <input
                id="hero-recipient-name"
                type="text"
                value={name}
                onChange={handleInputChange}
                placeholder="Ananya"
                autoComplete="off"
                maxLength={28}
                className="mt-0.5 block w-full rounded-none border-0 border-b-2 border-dotted border-[#F0B5C7] bg-transparent py-1.5 font-hand text-[28px] leading-[1.3] font-medium text-[#1A1A2E] placeholder:text-[#8A8AA3]/65 focus:border-b-2 focus:border-solid focus:border-[#E91E63] focus:outline-none"
              />
            </label>

            <p className="mt-4 max-w-[42ch] text-[16px] leading-[1.55] text-[#4A4A6A] md:text-[18.5px]">
              Their name goes on the tag. Inside: a bow to pull, a cake, your photos and a letter in
              your words.
            </p>

            <div className="mt-6 flex items-center gap-3.5">
              <span className="om-stamp shrink-0">
                <span className="om-stamp-inner px-3 py-2 text-[22px] tabular-nums">₹199</span>
              </span>
              <p className="text-[14px] leading-[1.4] text-[#4A4A6A]">
                paid once by UPI,
                <br />
                sent as one link
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="submit" className="om-btn">
                Make the rest of the gift
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
