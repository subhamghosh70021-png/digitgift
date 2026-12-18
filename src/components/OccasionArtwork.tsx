import { useState } from 'react';
import { MEDIA } from '../lib/assets';

export type OccasionId =
  | 'birthday'
  | 'girlfriend'
  | 'friendship'
  | 'anniversary'
  | 'proposal'
  | 'apology'
  | 'puzzle'
  | 'rakshabandhan';

function SafeImg({
  src,
  alt,
  className = '',
  fallbackBg = 'linear-gradient(135deg,#FFE1E9,#FFF5F7)',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackBg?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return <div aria-label={alt} className={className} style={{ background: fallbackBg }} />;
  }
  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function HeroPhonePreview({ name }: { name: string }) {
  const display = name.trim() || 'Ananya';
  return (
    <div className="relative flex aspect-[420/860] w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#1A1A2E] via-[#2A1B3D] to-[#4A1C40] p-4 text-center text-white">
      {/* Subtle twinkling stars */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'radial-gradient(#FFD93D 1.1px, transparent 1.2px), radial-gradient(#FFD1DC 1px, transparent 1.2px)',
          backgroundSize: '42px 42px',
          backgroundPosition: '0 0, 21px 21px',
        }}
      />

      {/* Notch */}
      <div className="relative z-10 h-3 w-14 rounded-full bg-black/45" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center px-1">
        {/* Mini glowing gift icon */}
        <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-md md:h-16 md:w-16" aria-hidden="true">
          <rect x="12" y="28" width="40" height="28" rx="5" fill="#E91E63" />
          <rect x="8" y="21" width="48" height="10" rx="4" fill="#FF6B8B" />
          <rect x="28" y="21" width="8" height="35" fill="#FFD93D" />
          <path
            d="M32 21c-6-10-16-8-14 0 1 3 6 0 14 0Zm0 0c6-10 16-8 14 0-1 3-6 0-14 0Z"
            fill="#FFD1DC"
          />
        </svg>

        <p className="mt-3 text-[9px] font-semibold tracking-[0.22em] text-[#FFD1DC] uppercase md:text-[10px]">
          A surprise for
        </p>
        <p className="mt-1 max-w-full truncate font-display text-[22px] leading-tight text-white md:text-[26px]">
          {display}
        </p>
        <p className="mt-2 font-hand text-[10px] leading-snug text-[#FFE6EE]/90 md:text-[11px]">
          Someone who loves you made this — just for you.
        </p>
      </div>

      <div className="relative z-10 w-full pb-2">
        <div className="mx-auto w-full rounded-xl bg-[#E91E63] py-2 text-[11px] font-semibold text-white shadow-md md:py-2.5 md:text-[12px]">
          Unwrap it
        </div>
        <p className="mt-2 text-[8.5px] text-white/60 md:text-[9.5px]">
          Sound on for the full magic
        </p>
      </div>
    </div>
  );
}

export function OccasionArtwork({ id, title }: { id: OccasionId; title: string }) {
  switch (id) {
    case 'birthday':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-[#211A36] via-[#3A1C3F] to-[#691F4A]">
          <SafeImg
            src={MEDIA.rooftopFairy}
            alt={title}
            className="h-full w-full object-cover opacity-55 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A2E]/85 via-[#2E1635]/35 to-transparent" />
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center text-white">
            <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow" aria-hidden="true">
              <rect x="14" y="34" width="36" height="18" rx="4" fill="#F7B3C6" />
              <rect x="20" y="23" width="24" height="12" rx="3" fill="#FFE1E9" />
              <rect x="30" y="13" width="4" height="10" rx="1" fill="#E91E63" />
              <path d="M32 6c2.6 2.8 3 5.2 0 7-3-1.8-2.6-4.2 0-7Z" fill="#FFD93D" />
              <ellipse cx="32" cy="54" rx="22" ry="3" fill="#FFFFFF" opacity="0.9" />
            </svg>
            <span className="mt-2 text-[9px] font-semibold tracking-[0.22em] text-[#FFD1DC] uppercase">
              A surprise for
            </span>
            <span className="mt-0.5 font-display text-[22px] leading-tight">Happy Birthday</span>
            <span className="mt-2 rounded-lg bg-[#E91E63] px-3 py-1 text-[10px] font-semibold">
              Pull &amp; release
            </span>
          </div>
        </div>
      );

    case 'girlfriend':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-[#2D1422]">
          <SafeImg
            src={MEDIA.coffeeTable}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2B1020]/85 via-[#2B1020]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-left text-white">
            <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#FFD1DC] uppercase">
              Room 01 of 10
            </p>
            <p className="mt-0.5 font-display text-[20px] leading-tight">The Little Things</p>
            <p className="mt-1 font-hand text-[11px] text-[#FFE6EE]">tap the door to step inside</p>
          </div>
        </div>
      );

    case 'friendship':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-[#1D243B]">
          <SafeImg
            src={MEDIA.beachSunset}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161B2E]/85 via-[#161B2E]/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-left text-white">
            <p className="text-[9.5px] font-semibold tracking-[0.2em] text-[#FFD93D] uppercase">
              Private Gallery
            </p>
            <p className="mt-0.5 font-display text-[19px] leading-tight">Museum of Us</p>
            <p className="mt-1 font-hand text-[11px] text-[#FFF3D6]">knock three times</p>
          </div>
        </div>
      );

    case 'anniversary':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-[#1C1610]">
          <SafeImg
            src={MEDIA.sparklersNight}
            alt={title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#14100C]/90 via-[#14100C]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-center text-white">
            <p className="text-[9.5px] font-semibold tracking-[0.24em] text-[#F5D07A] uppercase">
              2023 — 2026
            </p>
            <p className="mt-0.5 font-display text-[20px] leading-tight text-[#FFF6DC]">
              Every Golden Year
            </p>
            <div className="mx-auto mt-2 h-[1.5px] w-14 bg-[#F5D07A]/70" />
          </div>
        </div>
      );

    case 'proposal':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-b from-[#FFF0F5] via-[#FFE0EB] to-[#FFD1DC]">
          <SafeImg
            src={MEDIA.picnicMeadow}
            alt={title}
            className="h-full w-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#3B1024]/85 via-[#3B1024]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-center text-white">
            <p className="font-display text-[19px] leading-tight">Will you be mine?</p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <span className="rounded-lg bg-[#E91E63] px-3 py-1 text-[10px] font-semibold text-white">
                Yes, always
              </span>
              <span className="rounded-lg border border-white/50 bg-white/15 px-2.5 py-1 text-[10px] font-medium text-white">
                No
              </span>
            </div>
          </div>
        </div>
      );

    case 'apology':
      return (
        <div className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#F4F1EE] via-[#ECE7E2] to-[#E2DBD4] p-5 text-center">
          {/* Paper letter + muted wax seal */}
          <div className="relative w-[78%] rounded-sm border border-[#D8CEC4] bg-[#FFFDFB] p-4 shadow-md -rotate-2">
            <div className="mx-auto h-[1.5px] w-10 bg-[#D8CEC4]" />
            <p className="mt-2.5 font-display text-[18px] leading-tight text-[#1A1A2E]">
              I&apos;m really sorry.
            </p>
            <p className="mt-1.5 font-hand text-[11px] leading-snug text-[#4A4A6A]">
              Read this whenever you feel ready.
            </p>
            <div className="mx-auto mt-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#C2185B] text-[10px] text-white shadow-sm">
              <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
                <path d="M10 17s-6.5-3.9-7.5-8C1.7 5.8 4.4 3.5 7 4.4c1.3.4 2.3 1.4 3 2.5.7-1.1 1.7-2.1 3-2.5 2.6-.9 5.3 1.4 4.5 4.6-1 4.1-7.5 8-7.5 8Z" />
              </svg>
            </div>
          </div>
        </div>
      );

    case 'puzzle':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-[#1A1A2E] p-2">
          <div className="grid h-full w-full grid-cols-3 grid-rows-3 gap-1">
            {[0, 1, 2, 3, 5, 4, 6, 7, -1].map((tile, idx) =>
              tile === -1 ? (
                <div
                  key={idx}
                  className="flex items-center justify-center rounded-[3px] border border-dashed border-[#FFD1DC]/50 bg-[#262642] font-hand text-[9px] text-[#FFD1DC]"
                >
                  slide
                </div>
              ) : (
                <div
                  key={idx}
                  className="rounded-[3px] bg-cover"
                  style={{
                    backgroundImage: `url(${MEDIA.beachSunset})`,
                    backgroundSize: '300% 300%',
                    backgroundPosition: `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%`,
                  }}
                />
              ),
            )}
          </div>
        </div>
      );

    case 'rakshabandhan':
      return (
        <div className="relative aspect-square w-full overflow-hidden bg-[#2E1E19]">
          <SafeImg
            src={MEDIA.rakhiDiyaDoor}
            alt={title}
            className="h-full w-full object-cover opacity-90 saturate-[0.72]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A120F]/75 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-4 text-center text-white">
            <p className="font-hand text-[11px] text-[#FFE8C8]">A quiet doorway waiting to open</p>
          </div>
        </div>
      );
  }
}
