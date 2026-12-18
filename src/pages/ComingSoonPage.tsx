import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Flame, Loader2 } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { MEDIA } from '../lib/assets';
import { joinWaitlist } from '../lib/giftService';
import { GIFT_LIMITS } from '../lib/types';
import { Link } from '../lib/router';

export function ComingSoonPage() {
  const [lit, setLit] = useState(false);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Raksha Bandhan — Coming Soon | OurMoments';
    return () => {
      document.title = 'OurMoments — Personalized Digital Gifts That Feel Real';
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = email.trim();
    if (!GIFT_LIMITS.EMAIL_PATTERN.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await joinWaitlist(trimmed, 'rakshabandhan');
      setDone(true);
    } catch {
      setError('Could not save your email right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9FB]">
      <Header />
      <main className="om-dots flex flex-1 items-center justify-center px-5 py-12 md:py-16">
        <div className="om-paper relative w-full max-w-[560px] rounded-2xl border border-[#F5DDE5] p-6 text-center sm:p-10">
          <span aria-hidden="true" className="om-tape -rotate-2" />
          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#C2185B] uppercase">
            Coming soon
          </p>
          <h1 className="mt-2 font-display text-[34px] leading-tight text-[#1A1A2E] sm:text-[42px]">
            Raksha Bandhan
          </h1>
          <p className="mx-auto mt-2 max-w-[38ch] font-hand text-[16px] text-[#4A4A6A]">
            A shut door and an unlit diya. Tap the lamp to light it while we finish the surprise.
          </p>

          <button
            type="button"
            onClick={() => setLit((v) => !v)}
            aria-pressed={lit}
            className="group relative mx-auto mt-6 block w-full max-w-[360px] cursor-pointer overflow-hidden rounded-xl border border-[#F5DDE5] shadow-md"
          >
            <img
              src={MEDIA.rakhiDiyaDoor}
              alt="Carved wooden doorway with clay diya and silk rakhi"
              referrerPolicy="no-referrer"
              className={`aspect-[4/3] w-full object-cover transition-all duration-700 ${
                lit ? 'brightness-110 saturate-110' : 'brightness-90 saturate-70'
              }`}
            />
            {lit && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 60% 70%, rgba(255, 208, 96, 0.35), transparent 55%)',
                }}
              />
            )}
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1A1A2E]/75 px-3 py-1.5 text-[12px] font-medium text-white">
              <Flame
                className={`h-3.5 w-3.5 ${lit ? 'text-[#FFD93D]' : 'text-white/60'}`}
                aria-hidden="true"
              />
              <span>{lit ? 'Diya lit' : 'Light the diya'}</span>
            </span>
          </button>

          {!done ? (
            <form onSubmit={handleSubmit} className="mx-auto mt-7 max-w-sm">
              <label htmlFor="waitlist-email" className="block text-[13.5px] font-medium text-[#1A1A2E]">
                Get one email when it opens
              </label>
              <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="waitlist-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setError(null);
                    setEmail(e.target.value.slice(0, GIFT_LIMITS.EMAIL_MAX));
                  }}
                  placeholder="you@example.com"
                  className="min-h-[46px] flex-1 rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-3.5 text-[15px] text-[#1A1A2E] placeholder:text-[#8A8AA3] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                />
                <button type="submit" disabled={submitting} className="om-btn !min-h-[46px] !px-5">
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    'Notify me'
                  )}
                </button>
              </div>
              {error && (
                <p role="alert" className="mt-2.5 flex items-center justify-center gap-1.5 text-[13px] text-[#C2185B]">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
              )}
            </form>
          ) : (
            <div className="om-pop mt-7 inline-flex items-center gap-2 rounded-xl bg-[#FFF5F7] px-4 py-3 text-[14px] font-semibold text-[#C2185B]">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>You&apos;re on the list! We&apos;ll send one note when it&apos;s ready.</span>
            </div>
          )}

          <div className="mt-7">
            <Link
              to="/birthday"
              className="text-[14px] font-medium text-[#4A4A6A] underline decoration-[#F0C2D0] underline-offset-4 hover:text-[#C2185B]"
            >
              Or make a Birthday gift today →
            </Link>
          </div>
        </div>
      </main>
      <Footer showHelpPostcard={false} />
    </div>
  );
}
