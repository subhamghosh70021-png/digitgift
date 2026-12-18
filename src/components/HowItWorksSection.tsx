import { useEffect, useState } from 'react';
import { HeroPhonePreview } from './OccasionArtwork';

const STEPS = [
  {
    num: '1',
    title: 'Fill it in',
    desc: 'Their name, a few photos and a letter.',
  },
  {
    num: '2',
    title: 'Watch it free, then pay ₹199',
    desc: 'Walk through the whole gift first. Pay by UPI only if you like it.',
  },
  {
    num: '3',
    title: 'Send the link',
    desc: 'On WhatsApp or anywhere. It stays live for 90 days.',
  },
] as const;

export function HowItWorksSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % STEPS.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <section
      id="how-it-works"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="bg-[#FFF9FB] px-5 py-12 md:px-12 md:py-20 2xl:px-14 2xl:py-24"
    >
      <div className="mx-auto grid max-w-[1080px] items-center gap-7 md:grid-cols-2 md:gap-14 xl:max-w-[1240px] 2xl:max-w-[1360px]">
        <div>
          <h2 className="font-display text-[31px] leading-[1.08] font-normal tracking-[-0.01em] text-balance text-[#1A1A2E] md:text-[46px] xl:text-[50px]">
            Three steps, all on your phone
          </h2>

          <ol className="m-0 mt-6 grid list-none gap-2.5 p-0">
            {STEPS.map((step, idx) => {
              const isOn = active === idx;
              return (
                <li key={step.num}>
                  <button
                    type="button"
                    onClick={() => {
                      setActive(idx);
                      setPaused(true);
                    }}
                    aria-pressed={isOn}
                    className={`relative grid w-full cursor-pointer grid-cols-[38px_minmax(0,1fr)] gap-3 rounded-[14px] px-3.5 pt-3.5 pb-4.5 text-left transition-all duration-300 ${
                      isOn ? 'bg-white shadow-[var(--om-sh1)]' : 'bg-transparent hover:bg-white/60'
                    }`}
                  >
                    <span
                      className={`font-display text-[28px] leading-none tabular-nums transition-colors duration-300 ${
                        isOn ? 'text-[#E91E63]' : 'text-[#FFD1DC]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3 className="font-sans text-[17px] font-semibold tracking-[-0.005em] text-[#1A1A2E]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-relaxed text-[#4A4A6A]">{step.desc}</p>
                    </div>
                    {isOn && !paused && (
                      <span
                        key={active}
                        aria-hidden="true"
                        className="om-step-bar absolute right-3.5 bottom-[7px] left-3.5 h-[2px] rounded-full bg-[#E91E63]"
                      />
                    )}
                    {isOn && paused && (
                      <span
                        aria-hidden="true"
                        className="absolute right-3.5 bottom-[7px] left-3.5 h-[2px] rounded-full bg-[#E91E63]"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Phone mockup cross-fading between the 3 steps */}
        <div className="relative mx-auto aspect-[1/1.98] w-[216px] md:w-[260px]">
          {/* Step 1: Builder form screen */}
          <div
            aria-hidden={active !== 0}
            className={`absolute inset-0 overflow-hidden rounded-[28px] border-[6px] border-[#1A1A2E] bg-[#FFF9FB] shadow-[var(--om-sh2)] transition-all duration-500 ${
              active === 0 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
            }`}
          >
            <div className="flex h-full flex-col justify-between p-4">
              <div>
                <div className="mx-auto h-3 w-14 rounded-full bg-[#1A1A2E]/15" />
                <div className="mt-4 flex items-center justify-between text-[10px] font-semibold text-[#C2185B]">
                  <span>Step 1 of 6</span>
                  <div className="flex gap-1">
                    <span className="h-1 w-4 rounded-full bg-[#E91E63]" />
                    <span className="h-1 w-2 rounded-full bg-[#FFD1DC]" />
                    <span className="h-1 w-2 rounded-full bg-[#FFD1DC]" />
                  </div>
                </div>
                <p className="mt-3 font-display text-[19px] leading-tight text-[#1A1A2E]">
                  Who&apos;s the birthday star?
                </p>
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-[#F5DDE5] bg-white px-3 py-2">
                    <p className="text-[9px] font-semibold tracking-wider text-[#666685] uppercase">
                      Their name
                    </p>
                    <p className="font-hand text-[14px] text-[#1A1A2E]">Ananya</p>
                  </div>
                  <div className="rounded-xl border border-[#F5DDE5] bg-white px-3 py-2">
                    <p className="text-[9px] font-semibold tracking-wider text-[#666685] uppercase">
                      Your name
                    </p>
                    <p className="font-hand text-[14px] text-[#1A1A2E]">Rahul</p>
                  </div>
                  <div className="rounded-xl border border-[#F5DDE5] bg-white px-3 py-2">
                    <p className="text-[9px] font-semibold tracking-wider text-[#666685] uppercase">
                      Their birthday
                    </p>
                    <p className="text-[12px] font-medium text-[#1A1A2E] tabular-nums">14 Aug 2026</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl bg-[#E91E63] py-2.5 text-center text-[12px] font-semibold text-white">
                Let&apos;s begin
              </div>
            </div>
          </div>

          {/* Step 2: Free preview screen */}
          <div
            aria-hidden={active !== 1}
            className={`absolute inset-0 overflow-hidden rounded-[28px] border-[6px] border-[#1A1A2E] bg-[#1A1A2E] shadow-[var(--om-sh2)] transition-all duration-500 ${
              active === 1 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
            }`}
          >
            <HeroPhonePreview name="Ananya" />
            <div className="absolute top-3 left-3 rounded-md bg-black/55 px-2 py-0.5 text-[8px] font-semibold tracking-wider text-[#FFD1DC] uppercase">
              Preview mode
            </div>
          </div>

          {/* Step 3: WhatsApp share screen */}
          <div
            aria-hidden={active !== 2}
            className={`absolute inset-0 overflow-hidden rounded-[28px] border-[6px] border-[#1A1A2E] bg-[#0B141A] text-white shadow-[var(--om-sh2)] transition-all duration-500 ${
              active === 2 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
            }`}
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center gap-2.5 bg-[#1F2C34] px-3.5 py-3">
                <div className="h-7 w-7 rounded-full bg-[#3B4A54]" />
                <div className="space-y-1">
                  <div className="h-2.5 w-16 rounded-full bg-white/35" />
                  <div className="text-[9px] text-[#8696A0]">online</div>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-end gap-2.5 p-3">
                <div className="self-start rounded-xl rounded-tl-sm bg-[#202C33] px-3 py-2 text-[11px] text-[#E9EDEF]">
                  Wait what are you sending at 11:59?
                </div>
                <div className="self-end overflow-hidden rounded-xl rounded-tr-sm bg-[#005C4B] p-1.5 text-[11px] text-[#E9EDEF]">
                  <div className="rounded-lg bg-black/25 p-2">
                    <p className="font-display text-[12px] text-[#FFD1DC]">
                      A birthday surprise
                    </p>
                    <p className="mt-0.5 text-[9.5px] text-white/75">ourmoments.live/s/••••</p>
                  </div>
                  <p className="px-1.5 pt-1.5 pb-0.5 text-[10.5px] leading-snug">
                    Made this for you. Open right at midnight.
                  </p>
                </div>
                <div className="self-start rounded-xl rounded-tl-sm bg-[#202C33] px-3 py-2 text-[11px] text-[#E9EDEF]">
                  I am actually crying right now
                </div>
              </div>
              <div className="flex items-center gap-2 bg-[#1F2C34] px-3 py-2.5">
                <div className="h-6 flex-1 rounded-full bg-[#2A3942] px-3 text-[9.5px] leading-6 text-[#8696A0]">
                  Message
                </div>
                <div className="h-6 w-6 rounded-full bg-[#00A884]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
