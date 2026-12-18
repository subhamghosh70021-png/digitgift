import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { submitSupportMessage } from '../lib/giftService';
import { GIFT_LIMITS } from '../lib/types';

export type StaticPageKey =
  | 'about'
  | 'contact'
  | 'privacy'
  | 'terms'
  | 'refunds'
  | 'shipping'
  | 'cookies'
  | 'data-deletion';

const CONTENT: Record<
  Exclude<StaticPageKey, 'contact'>,
  { title: string; subtitle: string; paragraphs: string[] }
> = {
  about: {
    title: 'About OurMoments',
    subtitle: 'Little handmade pages for the people you care about.',
    paragraphs: [
      'Most digital wishes disappear three messages up a chat thread. OurMoments turns names, photos, and a heartfelt letter into a quiet, interactive surprise page that opens on any phone without installing an app.',
      'Whether it is a midnight birthday countdown, a trail of ten rooms, or a simple photo puzzle hiding a note, every template is built to feel personal—like tearing open paper ribbon rather than scrolling a feed.',
      'On this app, you can craft and publish full Birthday gifts directly for free with real cloud share links, and explore interactive demo previews of our other six occasions.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Your memories belong to you and the person you send them to.',
    paragraphs: [
      'No account or sign-in is required to create, publish, or open a gift. When you publish a Birthday gift, we store only the content you type and upload (recipient first name, sender name, optional turning age and birthday date, cake choice, balloon messages, optional background music clip, letter, and up to 5 compressed photos).',
      'Published gifts are never listed publicly or indexed. Each link uses a randomly generated 18-character identifier so only people you share the exact URL with can open it.',
      'Links you create are saved locally in your browser so you can revisit them anytime under My gifts.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Simple, plain-language rules for using OurMoments.',
    paragraphs: [
      'You are responsible for the text, photos, and audio clips you place inside a gift. Please upload only media you have permission to share and keep content respectful and lawful.',
      'Each published Birthday gift remains active for 90 days (3 months) from creation, after which it displays an expired notice.',
      'We may remove content that violates these terms or abuses storage limits.',
    ],
  },
  refunds: {
    title: 'Refund Policy',
    subtitle: 'Transparent and human support.',
    paragraphs: [
      'Birthday gifts created on this app publish directly for free with no payment screen, so no charge is collected.',
      'For the standard OurMoments ₹199 UPI experience referenced in the help card, if a duplicate charge occurs or a link is not delivered, contacting support with the UPI reference resolves the link or refund promptly.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    subtitle: 'Instant digital delivery—no parcels or courier delays.',
    paragraphs: [
      'OurMoments gifts are 100% digital web pages. Nothing is shipped physically.',
      'As soon as you finish and publish your gift, your private shareable link is generated right away so you can send it on WhatsApp, Instagram DM, or any messaging app—even at 11:59 PM.',
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    subtitle: 'Only the essentials needed to keep your draft and created links handy.',
    paragraphs: [
      'We use browser local storage to save your in-progress Birthday gift draft so an accidental refresh never loses your letter or photos, and to keep a private list of links you created on this browser.',
      'We do not require login cookies and we do not load third-party ad tracking pixels.',
    ],
  },
  'data-deletion': {
    title: 'Data Deletion',
    subtitle: 'Request removal of a published gift whenever you choose.',
    paragraphs: [
      'Every published gift automatically expires after 90 days. You can also clear your saved list on this browser anytime from the My gifts page.',
      'If you would like a published gift link or its uploaded photos/audio removed earlier, share the link URL through the Contact page or email support@ourmoments.live.',
    ],
  },
};

export function StaticPage({ page }: { page: StaticPageKey }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const title = page === 'contact' ? 'Contact us' : CONTENT[page].title;

  useEffect(() => {
    document.title = `${title} | OurMoments`;
    return () => {
      document.title = 'OurMoments — Personalized Digital Gifts That Feel Real';
    };
  }, [title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (contact.trim().length < 3) {
      setError('Please share your email or WhatsApp number.');
      return;
    }
    if (message.trim().length < GIFT_LIMITS.SUPPORT_MESSAGE_MIN) {
      setError('Please write a brief message.');
      return;
    }
    setSending(true);
    try {
      await submitSupportMessage({ name, contact, message });
      setSent(true);
      setMessage('');
    } catch {
      setError('Could not send your message right now. Please try again or reach out on WhatsApp.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9FB]">
      <Header />
      <main className="om-dots flex-1 px-5 py-12 md:px-12 md:py-16">
        <article className="om-paper relative mx-auto max-w-[680px] rounded-2xl border border-[#F5DDE5] p-6 sm:p-10">
          <span aria-hidden="true" className="om-tape -rotate-2" />
          <h1 className="font-display text-[32px] leading-tight text-[#1A1A2E] sm:text-[40px]">
            {title}
          </h1>

          {page === 'contact' ? (
            <>
              <p className="mt-2 text-[15.5px] text-[#4A4A6A]">
                Write to us below or reach us directly on{' '}
                <a
                  href="https://wa.me/918434844427"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#C2185B] underline underline-offset-2"
                >
                  WhatsApp +91 84348 44427
                </a>{' '}
                and{' '}
                <a
                  href="mailto:support@ourmoments.live"
                  className="font-semibold text-[#C2185B] underline underline-offset-2"
                >
                  support@ourmoments.live
                </a>
                .
              </p>

              {sent ? (
                <div className="om-pop mt-6 flex items-center gap-2 rounded-xl bg-[#FFF5F7] p-4 text-[14.5px] font-semibold text-[#C2185B]">
                  <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Message received! We&apos;ll get back to you soon.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <label className="block">
                    <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                      Your name
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value.slice(0, GIFT_LIMITS.SUPPORT_NAME_MAX))}
                      className="mt-1.5 w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-3.5 py-2.5 text-[15px] text-[#1A1A2E] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                      Email or WhatsApp number
                    </span>
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) =>
                        setContact(e.target.value.slice(0, GIFT_LIMITS.SUPPORT_CONTACT_MAX))
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-3.5 py-2.5 text-[15px] text-[#1A1A2E] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="block text-[12px] font-semibold tracking-wider text-[#4A4A6A] uppercase">
                      Message
                    </span>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) =>
                        setMessage(e.target.value.slice(0, GIFT_LIMITS.SUPPORT_MESSAGE_MAX))
                      }
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#F0C8D4] bg-[#FFF9FB] px-3.5 py-2.5 text-[15px] text-[#1A1A2E] focus:border-[#E91E63] focus:bg-white focus:outline-none"
                    />
                  </label>
                  {error && (
                    <p role="alert" className="flex items-center gap-1.5 text-[13.5px] text-[#C2185B]">
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{error}</span>
                    </p>
                  )}
                  <button type="submit" disabled={sending} className="om-btn">
                    {sending ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      'Send message'
                    )}
                  </button>
                </form>
              )}
            </>
          ) : (
            <>
              <p className="mt-2 font-hand text-[16px] text-[#C2185B]">{CONTENT[page].subtitle}</p>
              <div className="mt-6 space-y-4 text-[15.5px] leading-[1.7] text-[#4A4A6A]">
                {CONTENT[page].paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            </>
          )}
        </article>
      </main>
      <Footer showHelpPostcard={false} />
    </div>
  );
}
