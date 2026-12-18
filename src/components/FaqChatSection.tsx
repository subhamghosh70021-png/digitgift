import { useEffect, useRef, useState } from 'react';
import { BrandMark } from './BrandMark';

interface FaqItem {
  id: string;
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'preview',
    q: 'Can I see it before I pay?',
    a: 'Yes. Every gift has a free preview with your own names and photos, exactly as they will see it. You pay only when you are happy with it.',
  },
  {
    id: 'nolink',
    q: "Money left my account but I didn't get a link",
    a: "Don't pay twice. Message us on WhatsApp at +91 84348 44427 with your UPI reference number or screenshot and we will send your live link right away.",
  },
  {
    id: 'howlong',
    q: 'How long until I get my link?',
    a: 'Usually within seconds. As soon as you publish your gift, your private shareable link appears right on screen with one-tap copy and WhatsApp buttons.',
  },
  {
    id: 'send',
    q: 'How do I send it to them?',
    a: 'Copy the private link or tap the WhatsApp button and paste it into any chat — WhatsApp, Instagram DM, iMessage, or SMS. No app install is needed to open it.',
  },
  {
    id: 'live',
    q: 'How long does it stay live?',
    a: 'Every gift stays live and active for 90 days (3 months) from the day it is created, so they can revisit their letter and photos whenever they like.',
  },
  {
    id: 'cost',
    q: 'What does it cost?',
    a: 'Standard OurMoments gifts are ₹199 paid once with no subscription. On this app, Birthday gifts publish directly for free without any payment screen.',
  },
  {
    id: 'midnight',
    q: 'Can it open at exactly midnight?',
    a: 'Yes! On the Birthday gift, pick their birthday date in Step 1. If they tap your link early, a live countdown holds the surprise until 12:00 AM.',
  },
  {
    id: 'privacy',
    q: 'Who else can see our photos?',
    a: 'Only people you share the exact private link with. Gifts are never listed publicly or searchable, no account is needed, and each link expires automatically after 90 days.',
  },
  {
    id: 'twice',
    q: 'I paid twice by mistake. What now?',
    a: 'Send both UPI transaction IDs to support@ourmoments.live or WhatsApp +91 84348 44427 and we will refund the duplicate charge promptly.',
  },
];

interface Bubble {
  id: string;
  sender: 'us' | 'me';
  text: string;
}

export function FaqChatSection() {
  const [bubbles, setBubbles] = useState<Bubble[]>([
    { id: 'greet', sender: 'us', text: 'Hi! What would you like to know?' },
    { id: 'q-preview', sender: 'me', text: FAQ_ITEMS[0].q },
    { id: 'a-preview', sender: 'us', text: FAQ_ITEMS[0].a },
  ]);
  const [askedIds, setAskedIds] = useState<Set<string>>(() => new Set(['preview']));
  const [typing, setTyping] = useState(false);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [bubbles, typing]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const ask = (item: FaqItem) => {
    if (askedIds.has(item.id) || typing) return;
    setAskedIds((prev) => new Set(prev).add(item.id));
    setBubbles((prev) => [...prev, { id: `q-${item.id}`, sender: 'me', text: item.q }]);
    setTyping(true);
    timerRef.current = window.setTimeout(() => {
      setTyping(false);
      setBubbles((prev) => [...prev, { id: `a-${item.id}`, sender: 'us', text: item.a }]);
    }, 520);
  };

  const remaining = FAQ_ITEMS.filter((item) => !askedIds.has(item.id));

  return (
    <section
      id="faq"
      className="bg-[#FFF9FB] px-5 py-12 md:px-12 md:py-20 2xl:px-14 2xl:py-24"
    >
      <div className="mx-auto grid max-w-[1080px] items-start gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-14 xl:max-w-[1240px] 2xl:max-w-[1360px]">
        <div>
          <h2 className="font-display text-[31px] leading-[1.08] font-normal tracking-[-0.01em] text-balance text-[#1A1A2E] md:text-[46px] xl:text-[50px]">
            Ask us anything before you pay
          </h2>
          <p className="mt-2.5 max-w-[38ch] text-[16px] text-[#4A4A6A] md:text-[18px]">
            These are the questions people send us most. Tap one.
          </p>
        </div>

        <div className="om-paper w-full max-w-[540px] overflow-hidden rounded-[18px] border border-[#F5DDE5] md:justify-self-end">
          {/* Chat header */}
          <div className="flex items-center gap-2.5 border-b border-[#F5DDE5] bg-white px-3.5 py-3">
            <BrandMark size="sm" showWordmark={false} />
            <div className="min-w-0">
              <strong className="block text-[14px] leading-tight font-semibold text-[#1A1A2E]">
                OurMoments
              </strong>
              <small className="block text-[11.5px] text-[#666685]">
                also on{' '}
                <a
                  href="https://wa.me/918434844427"
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#F0C2D0] underline-offset-2 hover:text-[#C2185B]"
                >
                  WhatsApp: +91 84348 44427
                </a>
              </small>
            </div>
          </div>

          {/* Messages thread */}
          <div
            ref={bodyRef}
            className="flex max-h-[380px] min-h-[210px] flex-col gap-2 overflow-y-auto bg-[#FFF5F8] p-3.5"
            aria-live="polite"
          >
            {bubbles.map((b) => (
              <div
                key={b.id}
                className={`om-pop max-w-[85%] rounded-[14px] px-3 py-2 text-[13.5px] leading-[1.4] ${
                  b.sender === 'us'
                    ? 'self-start rounded-bl-[4px] bg-white text-[#1A1A2E] shadow-[0_1px_1px_rgb(26_26_46/0.05)]'
                    : 'self-end rounded-br-[4px] bg-[#E91E63] text-white'
                }`}
              >
                {b.text}
              </div>
            ))}
            {typing && (
              <div
                aria-label="OurMoments is typing"
                className="flex items-center gap-1 self-start rounded-[14px] rounded-bl-[4px] bg-white px-3 py-2.5 shadow-[0_1px_1px_rgb(26_26_46/0.05)]"
              >
                <i className="om-typing-dot h-1.5 w-1.5 rounded-full bg-[#8A8AA3]" />
                <i
                  className="om-typing-dot h-1.5 w-1.5 rounded-full bg-[#8A8AA3]"
                  style={{ animationDelay: '150ms' }}
                />
                <i
                  className="om-typing-dot h-1.5 w-1.5 rounded-full bg-[#8A8AA3]"
                  style={{ animationDelay: '300ms' }}
                />
              </div>
            )}
          </div>

          {/* Question chips */}
          <div className="flex flex-wrap gap-2 border-t border-[#F5DDE5] bg-white p-3.5">
            {remaining.length > 0 ? (
              remaining.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  disabled={typing}
                  onClick={() => ask(item)}
                  className="cursor-pointer rounded-[10px] border-[1.5px] border-[#FFD1DC] bg-white px-3 py-2 text-left text-[13px] font-medium text-[#C2185B] transition-all duration-150 hover:-translate-y-px hover:bg-[#FFF5F7] disabled:opacity-50"
                >
                  {item.q}
                </button>
              ))
            ) : (
              <p className="text-[12.5px] text-[#666685]">
                That&apos;s all the common ones. Still unsure? Message us on{' '}
                <a
                  href="https://wa.me/918434844427"
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[#C2185B] underline underline-offset-2"
                >
                  WhatsApp
                </a>
                .
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
