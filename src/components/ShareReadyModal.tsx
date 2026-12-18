import { useEffect, useState } from 'react';
import { Check, Copy, Eye, MessageCircle, X } from 'lucide-react';
import { buildShareUrl, buildWhatsAppUrl } from '../lib/giftService';
import { useToast } from './Toast';

interface ShareReadyModalProps {
  giftId: string;
  recipientName: string;
  onClose: () => void;
  onOpenLive: () => void;
}

export function ShareReadyModal({
  giftId,
  recipientName,
  onClose,
  onOpenLive,
}: ShareReadyModalProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const shareUrl = buildShareUrl(giftId);
  const whatsappUrl = buildWhatsAppUrl(giftId, recipientName);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      showToast('Private link copied to clipboard');
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      showToast('Could not copy automatically — select the link below', 'error');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-ready-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A2E]/65 px-4 py-6 backdrop-blur-xs"
    >
      <div className="om-paper om-pop relative w-full max-w-[440px] rounded-2xl p-6 text-center sm:p-8">
        <span aria-hidden="true" className="om-tape -rotate-2" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#666685] transition-colors hover:bg-[#FFF5F7] hover:text-[#1A1A2E]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <h2
          id="share-ready-title"
          className="mt-2 font-display text-[28px] leading-tight font-normal text-[#1A1A2E]"
        >
          The surprise is ready!
        </h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#4A4A6A]">
          Send it at 12:00 AM sharp for maximum happy tears.
        </p>

        <div className="mt-5 rounded-xl border border-[#F5DDE5] bg-[#FFF5F7] px-3.5 py-2.5 text-left">
          <span className="block text-[10.5px] font-semibold tracking-wider text-[#666685] uppercase">
            Private link for {recipientName}
          </span>
          <p className="mt-0.5 truncate font-mono text-[13px] text-[#1A1A2E] select-all">
            {shareUrl}
          </p>
        </div>

        <div className="mt-5 flex flex-col gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="om-btn w-full"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="om-btn-ghost w-full"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[#C2185B]" aria-hidden="true" />
                <span>Link copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy the link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenLive}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[14px] font-semibold text-[#4A4A6A] transition-colors hover:bg-[#FFF5F7] hover:text-[#1A1A2E]"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            <span>See what they&apos;ll see</span>
          </button>
        </div>

        <p className="mt-5 text-[12px] leading-relaxed text-[#666685]">
          Your link and the photos on it stay live for 3 months — send it whenever the moment feels
          right.
        </p>
      </div>
    </div>
  );
}
