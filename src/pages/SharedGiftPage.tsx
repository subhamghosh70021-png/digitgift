import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { fetchPublishedGift } from '../lib/giftService';
import { PublishedGift } from '../lib/types';
import { BirthdayViewer } from '../components/BirthdayViewer';
import { Link } from '../lib/router';
import { isQuotaError } from '../lib/firebase';

export function SharedGiftPage({ giftId }: { giftId: string }) {
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'expired' | 'error'>('loading');
  const [gift, setGift] = useState<PublishedGift | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setStatus('loading');
      try {
        const result = await fetchPublishedGift(giftId);
        if (!active) return;
        if (!result) {
          setStatus('missing');
          return;
        }
        if (Date.now() > result.expiresAtMs) {
          setGift(result);
          setStatus('expired');
          return;
        }
        setGift(result);
        setStatus('ready');
        document.title = `A birthday surprise for ${result.recipientName} | OurMoments`;
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          isQuotaError(err)
            ? 'Our daily cloud database quota has been reached. It resets at midnight Pacific.'
            : 'We could not open this surprise right now. Please check your connection and try again.',
        );
        setStatus('error');
      }
    };
    void load();
    return () => {
      active = false;
      document.title = 'OurMoments — Personalized Digital Gifts That Feel Real';
    };
  }, [giftId]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#1A1A2E] via-[#2A1B3D] to-[#4A1C40] px-5 text-center text-white">
        <Loader2 className="h-7 w-7 animate-spin text-[#FFD1DC]" aria-hidden="true" />
        <p className="mt-4 font-display text-[24px]">Getting your surprise ready…</p>
      </div>
    );
  }

  if (status === 'expired') {
    return (
      <div className="om-dots flex min-h-screen items-center justify-center px-5 py-12">
        <div className="om-paper relative max-w-md rounded-2xl p-8 text-center">
          <span aria-hidden="true" className="om-tape -rotate-2" />
          <h1 className="font-display text-[30px] leading-tight text-[#1A1A2E]">
            This surprise has floated away
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4A4A6A]">
            Birthday surprises stay live for 3 months — this one has expired. The love behind it
            hasn&apos;t, though.
          </p>
          <Link to="/birthday" className="om-btn mt-6">
            Make Your Own
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'missing') {
    return (
      <div className="om-dots flex min-h-screen items-center justify-center px-5 py-12">
        <div className="om-paper relative max-w-md rounded-2xl p-8 text-center">
          <span aria-hidden="true" className="om-tape rotate-2" />
          <h1 className="font-display text-[30px] leading-tight text-[#1A1A2E]">
            We couldn&apos;t find that surprise
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4A4A6A]">
            The link may have been mistyped or may have expired. Ask them to send it again, or
            craft a new one of your own.
          </p>
          <Link to="/birthday" className="om-btn mt-6">
            Make Your Own
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'error' || !gift) {
    return (
      <div className="om-dots flex min-h-screen items-center justify-center px-5 py-12">
        <div className="om-paper relative max-w-md rounded-2xl p-8 text-center">
          <span aria-hidden="true" className="om-tape -rotate-1" />
          <h1 className="font-display text-[28px] leading-tight text-[#1A1A2E]">
            Could not load this gift
          </h1>
          <p className="mt-3 text-[14.5px] leading-relaxed text-[#4A4A6A]">{errorMsg}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className="om-btn">
              Try again
            </button>
            <Link to="/" className="om-btn-ghost">
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BirthdayViewer
      mode="live"
      data={{
        recipientName: gift.recipientName,
        senderName: gift.senderName,
        turningAge: gift.turningAge,
        birthdayDate: gift.birthdayDate,
        cakeFlavor: gift.cakeFlavor,
        balloons: gift.balloons,
        photos: gift.photos || [],
        musicMode: gift.musicMode,
        musicTitle: gift.musicTitle,
        customAudioMime: gift.audioMime,
        customAudioBase64: gift.customAudioBase64 || '',
        letter: gift.letter,
      }}
    />
  );
}
