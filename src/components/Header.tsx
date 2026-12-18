import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { Link, useRouter } from '../lib/router';

export function Header() {
  const { goToSection } = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleAnchor = (id: string) => {
    setOpen(false);
    goToSection(id);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#F5DDE5] bg-[#FFF9FB]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1080px] items-center justify-between gap-8 px-5 md:h-[68px] md:px-12 xl:max-w-[1240px] 2xl:max-w-[1360px] 2xl:px-14">
          <Link to="/" aria-label="OurMoments home" className="shrink-0 whitespace-nowrap py-1">
            <BrandMark />
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-[15px] font-medium text-[#4A4A6A] md:flex"
          >
            <button
              type="button"
              onClick={() => handleAnchor('gifts')}
              className="shrink-0 cursor-pointer whitespace-nowrap underline-offset-4 transition-colors hover:text-[#1A1A2E] hover:underline"
            >
              Gifts
            </button>
            <button
              type="button"
              onClick={() => handleAnchor('how-it-works')}
              className="shrink-0 cursor-pointer whitespace-nowrap underline-offset-4 transition-colors hover:text-[#1A1A2E] hover:underline"
            >
              How it works
            </button>
            <button
              type="button"
              onClick={() => handleAnchor('help')}
              className="shrink-0 cursor-pointer whitespace-nowrap underline-offset-4 transition-colors hover:text-[#1A1A2E] hover:underline"
            >
              Help
            </button>
            <Link
              to="/my-gifts"
              className="shrink-0 whitespace-nowrap underline-offset-4 transition-colors hover:text-[#1A1A2E] hover:underline"
            >
              My gifts
            </Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/birthday"
              className="om-btn !min-h-[40px] !rounded-[10px] !px-4 !text-[14px] md:!min-h-[42px] md:!px-5 md:!text-[14.5px]"
            >
              Make a gift
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#1A1A2E] transition-colors hover:bg-[#FFF5F7] md:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile slide-over drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-[#1A1A2E]/40 backdrop-blur-[2px]"
          />
          <div className="om-paper absolute inset-y-0 right-0 flex w-[280px] max-w-[85vw] flex-col p-6">
            <div className="flex items-center justify-between border-b border-[#F5DDE5] pb-4">
              <BrandMark size="sm" />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#1A1A2E] hover:bg-[#FFF5F7]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <nav className="mt-5 flex flex-col gap-1 text-[16px] font-medium text-[#1A1A2E]">
              <button
                type="button"
                onClick={() => handleAnchor('gifts')}
                className="flex min-h-[46px] items-center rounded-lg px-2 text-left hover:bg-[#FFF5F7]"
              >
                Gifts
              </button>
              <button
                type="button"
                onClick={() => handleAnchor('how-it-works')}
                className="flex min-h-[46px] items-center rounded-lg px-2 text-left hover:bg-[#FFF5F7]"
              >
                How it works
              </button>
              <button
                type="button"
                onClick={() => handleAnchor('faq')}
                className="flex min-h-[46px] items-center rounded-lg px-2 text-left hover:bg-[#FFF5F7]"
              >
                Questions
              </button>
              <Link
                to="/my-gifts"
                onClick={() => setOpen(false)}
                className="flex min-h-[46px] items-center rounded-lg px-2 hover:bg-[#FFF5F7]"
              >
                My gifts
              </Link>
              <a
                href="https://wa.me/918434844427"
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpen(false)}
                className="flex min-h-[46px] items-center rounded-lg px-2 text-[#C2185B] hover:bg-[#FFF5F7]"
              >
                WhatsApp us
              </a>
            </nav>
            <div className="mt-auto border-t border-[#F5DDE5] pt-4">
              <Link
                to="/birthday"
                onClick={() => setOpen(false)}
                className="om-btn w-full"
              >
                Make a gift
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
