import { useEffect, useState } from 'react';
import { Copy, ExternalLink, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { useToast } from '../components/Toast';
import {
  buildShareUrl,
  buildWhatsAppUrl,
  listLocalGifts,
  removeLocalGift,
} from '../lib/giftService';
import { LocalSavedGift } from '../lib/types';
import { Link } from '../lib/router';

export function MyGiftsPage() {
  const { showToast } = useToast();
  const [gifts, setGifts] = useState<LocalSavedGift[]>(() => listLocalGifts());
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'My Gifts | OurMoments';
    return () => {
      document.title = 'OurMoments — Personalized Digital Gifts That Feel Real';
    };
  }, []);

  const handleCopy = async (giftId: string) => {
    try {
      await navigator.clipboard.writeText(buildShareUrl(giftId));
      showToast('Private link copied');
    } catch {
      showToast('Could not copy link', 'error');
    }
  };

  const handleRemove = (gift: LocalSavedGift) => {
    removeLocalGift(gift.id);
    setGifts((prev) => prev.filter((g) => g.id !== gift.id));
    setConfirmRemoveId(null);
    showToast(`Removed ${gift.recipientName} from this list`);
  };

  const daysLeft = (expiresAtMs: number) => {
    const diff = expiresAtMs - Date.now();
    if (diff <= 0) return 'Expired';
    const d = Math.ceil(diff / (24 * 60 * 60 * 1000));
    return `${d} day${d === 1 ? '' : 's'} left`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9FB]">
      <Header />
      <main className="om-dots flex-1 px-5 py-12 md:px-12 md:py-16">
        <div className="mx-auto max-w-[820px]">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-[34px] leading-tight text-[#1A1A2E] md:text-[42px]">
                My gifts
              </h1>
              <p className="mt-1.5 text-[15px] text-[#4A4A6A]">
                Links you created on this browser — no account required. Each link stays live for 90
                days.
              </p>
            </div>
            <Link to="/birthday" className="om-btn !min-h-[42px] !px-4 !text-[14px]">
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New birthday gift</span>
            </Link>
          </div>

          {gifts.length === 0 ? (
            <div className="om-paper relative mt-8 rounded-2xl border border-[#F5DDE5] p-8 text-center">
              <span aria-hidden="true" className="om-tape rotate-2" />
              <h2 className="font-display text-[24px] text-[#1A1A2E]">No gifts saved here yet</h2>
              <p className="mx-auto mt-2 max-w-[40ch] text-[14.5px] text-[#4A4A6A]">
                Build a birthday surprise in under two minutes and publish a shareable link
                immediately without signing in.
              </p>
              <Link to="/birthday" className="om-btn mt-6">
                Make a birthday gift
              </Link>
            </div>
          ) : (
            <ul className="m-0 mt-7 grid list-none gap-4 p-0">
              {gifts.map((gift) => {
                const isConfirming = confirmRemoveId === gift.id;
                const musicLabel =
                  gift.musicMode === 'custom'
                    ? gift.musicTitle || 'Custom song'
                    : gift.musicMode === 'none'
                      ? 'No music'
                      : gift.musicMode === 'lullaby'
                        ? 'Starry lullaby'
                        : gift.musicMode === 'warm'
                          ? 'Warm chime'
                          : 'Music box';
                return (
                  <li
                    key={gift.id}
                    className="om-paper flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#F5DDE5] p-5"
                  >
                    <div className="min-w-0">
                      <h2 className="font-display text-[22px] leading-tight text-[#1A1A2E]">
                        For {gift.recipientName}
                      </h2>
                      <p className="mt-1 text-[13px] text-[#666685] tabular-nums">
                        Birthday · {gift.cakeFlavor} cake · {gift.photoCount} photo
                        {gift.photoCount === 1 ? '' : 's'} · {musicLabel} ·{' '}
                        {daysLeft(gift.expiresAtMs)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleCopy(gift.id)}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#FFD1DC] bg-[#FFF9FB] px-3 text-[13px] font-semibold text-[#C2185B] hover:bg-[#FFF5F7]"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Copy link</span>
                      </button>
                      <a
                        href={buildWhatsAppUrl(gift.id, gift.recipientName)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F5DDE5] bg-white px-3 text-[13px] font-semibold text-[#1A1A2E] hover:bg-[#FFF9FB]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                      <Link
                        to={`/s/${gift.id}`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#F5DDE5] bg-white px-3 text-[13px] font-semibold text-[#1A1A2E] hover:bg-[#FFF9FB]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open</span>
                      </Link>

                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRemove(gift)}
                            className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg bg-[#C2185B] px-3 text-[13px] font-semibold text-white hover:bg-[#A0134A]"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="inline-flex min-h-[40px] cursor-pointer items-center rounded-lg px-2.5 text-[13px] text-[#666685] hover:text-[#1A1A2E]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveId(gift.id)}
                          aria-label={`Remove gift for ${gift.recipientName} from this browser list`}
                          title="Remove from this browser list"
                          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#666685] hover:bg-[#FFF0F5] hover:text-[#C2185B]"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {gifts.length > 0 && (
            <p className="mt-5 text-[12.5px] text-[#666685]">
              Note: Removing an entry only hides it from this browser&apos;s list. Because no
              account is used, published links stay active until their 90-day expiry.
            </p>
          )}
        </div>
      </main>
      <Footer showHelpPostcard={false} />
    </div>
  );
}
