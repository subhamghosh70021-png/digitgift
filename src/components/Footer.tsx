import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { Link } from '../lib/router';

interface FooterProps {
  showHelpPostcard?: boolean;
}

export function Footer({ showHelpPostcard = true }: FooterProps) {
  return (
    <div className="bg-[#FFF5F7]">
      {showHelpPostcard && (
        <section id="help" className="px-5 pt-9 pb-14 md:px-12 md:pt-12 md:pb-16">
          <div className="om-paper relative mx-auto grid max-w-[640px] -rotate-1 grid-cols-[minmax(0,1fr)_auto] gap-4 rounded-md p-5 sm:p-7">
            <div className="min-w-0">
              <h3 className="font-sans text-[19px] font-semibold tracking-[-0.005em] text-[#1A1A2E]">
                Paid but no link?
              </h3>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#4A4A6A]">
                Don&apos;t pay again. Message us the UPI reference and we will send your link by
                hand.
              </p>
              <div className="mt-3.5 grid gap-1 font-sans text-[15px] font-semibold text-[#1A1A2E]">
                <a
                  href="https://wa.me/918434844427"
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-[44px] items-center border-b-[1.5px] border-dashed border-[#F0C2D0] pb-1 transition-colors hover:text-[#C2185B]"
                >
                  WhatsApp +91 84348 44427
                </a>
                <a
                  href="mailto:support@ourmoments.live"
                  className="flex min-h-[44px] items-center border-b-[1.5px] border-dashed border-[#F0C2D0] pb-1 transition-colors hover:text-[#C2185B]"
                >
                  support@ourmoments.live
                </a>
              </div>
            </div>

            <div className="self-start">
              <span className="om-stamp" aria-hidden="true">
                <span className="om-stamp-inner px-2.5 py-2.5 text-center text-[13px] tracking-wide">
                  HELP
                  <br />
                  DESK
                </span>
              </span>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[56px] right-[68px] hidden h-16 w-16 -rotate-[14deg] items-center justify-center rounded-full border-[1.5px] border-[#C2185B]/35 text-center text-[8px] font-semibold tracking-widest text-[#C2185B]/45 uppercase md:flex"
            >
              OUR
              <br />
              MOMENTS
            </div>
          </div>
        </section>
      )}

      <footer className="om-torn-top bg-[#1A1A2E] px-5 pt-12 pb-7 text-[14px] text-[#C9C9DA] md:px-12 md:pt-14 md:pb-8">
        <div className="mx-auto max-w-[1080px] xl:max-w-[1240px] 2xl:max-w-[1360px]">
          <div className="grid grid-cols-2 gap-x-5 gap-y-7 md:grid-cols-[1.6fr_1fr_1fr_1fr] md:gap-8">
            <div className="col-span-2 md:col-span-1">
              <Link to="/" aria-label="OurMoments home" className="inline-flex py-1">
                <BrandMark inverted />
              </Link>
              <p className="mt-2.5 max-w-[32ch] text-[#B4B4CA]">
                Gifts you build on your phone and send as one link.
              </p>
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
                <Link
                  to="/about-us"
                  className="inline-flex min-h-[40px] items-center text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-[#FFD1DC]"
                >
                  About us
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[40px] items-center text-white underline decoration-white/35 underline-offset-4 transition-colors hover:text-[#FFD1DC]"
                >
                  Contact
                </Link>
              </div>
            </div>

            <div>
              <h4 className="mb-2.5 font-sans text-[12.5px] font-bold tracking-[0.08em] text-white uppercase">
                Gifts
              </h4>
              <ul className="m-0 grid list-none p-0">
                {[
                  { label: 'Birthday', to: '/birthday' },
                  { label: 'Girlfriend', to: '/girlfriend' },
                  { label: 'Best friend', to: '/friendship' },
                  { label: 'Anniversary', to: '/anniversary' },
                  { label: 'Proposal', to: '/surprise' },
                  { label: 'Apology', to: '/apology' },
                  { label: 'Photo puzzle', to: '/puzzle' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-[40px] items-center text-[#C9C9DA] transition-colors hover:text-white md:min-h-[30px]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="flex items-center gap-2">
                  <Link
                    to="/coming-soon?product=rakshabandhan"
                    className="inline-flex min-h-[40px] items-center text-[#C9C9DA] transition-colors hover:text-white md:min-h-[30px]"
                  >
                    Raksha Bandhan
                  </Link>
                  <em className="rounded border border-[#FFD1DC]/45 px-1.5 py-0.5 text-[10px] tracking-[0.06em] text-[#FFD1DC] uppercase not-italic">
                    soon
                  </em>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-2.5 font-sans text-[12.5px] font-bold tracking-[0.08em] text-white uppercase">
                Help
              </h4>
              <ul className="m-0 grid list-none p-0">
                <li>
                  <a
                    href="https://wa.me/918434844427"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 text-[#C9C9DA] transition-colors hover:text-white md:min-h-[30px]"
                  >
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#FFD1DC]" aria-hidden="true" />
                    <span>WhatsApp +91 84348 44427</span>
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:support@ourmoments.live"
                    className="inline-flex min-h-[40px] items-center gap-2 text-[#C9C9DA] transition-colors hover:text-white md:min-h-[30px]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#FFD1DC]" aria-hidden="true" />
                    <span>support@ourmoments.live</span>
                  </a>
                </li>
                <li>
                  <a
                    href="https://instagram.com/ourmoments_live"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-2 text-[#C9C9DA] transition-colors hover:text-white md:min-h-[30px]"
                  >
                    <Instagram className="h-4 w-4 shrink-0 text-[#FFD1DC]" aria-hidden="true" />
                    <span>@ourmoments_live</span>
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="mb-2.5 font-sans text-[12.5px] font-bold tracking-[0.08em] text-white uppercase">
                Policies
              </h4>
              <ul className="m-0 grid list-none p-0">
                {[
                  { label: 'Privacy', to: '/privacy-policy' },
                  { label: 'Terms', to: '/terms' },
                  { label: 'Refunds', to: '/refund-policy' },
                  { label: 'Shipping', to: '/shipping-policy' },
                  { label: 'Cookies', to: '/cookie-policy' },
                  { label: 'Data deletion', to: '/data-deletion' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="inline-flex min-h-[40px] items-center text-[#C9C9DA] transition-colors hover:text-white md:min-h-[30px]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-7 border-t border-white/12 pt-4 text-center text-[12.5px] text-[#A4A4BC]">
            © 2026 OurMoments
          </div>
        </div>
      </footer>
    </div>
  );
}
