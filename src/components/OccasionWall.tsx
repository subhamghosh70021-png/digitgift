import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link } from '../lib/router';
import { OccasionArtwork, OccasionId } from './OccasionArtwork';

interface OccasionCard {
  id: OccasionId;
  title: string;
  price?: string;
  caption: string;
  to: string;
  rotate: number;
  tapeRotate: number;
  soon?: boolean;
}

const OCCASIONS: OccasionCard[] = [
  {
    id: 'birthday',
    title: 'Birthday',
    price: '₹199',
    caption: 'A bow to pull, a cake, balloons and your letter.',
    to: '/birthday',
    rotate: -2.1,
    tapeRotate: -4,
  },
  {
    id: 'girlfriend',
    title: 'Girlfriend',
    price: '₹199',
    caption: 'Ten rooms of the two of you, opened one at a time.',
    to: '/girlfriend',
    rotate: 1.7,
    tapeRotate: 5,
  },
  {
    id: 'friendship',
    title: 'Best friend',
    price: '₹199',
    caption: 'A museum of your friendship. Knock three times.',
    to: '/friendship',
    rotate: -1.4,
    tapeRotate: -3,
  },
  {
    id: 'anniversary',
    title: 'Anniversary',
    price: '₹199',
    caption: 'Your years together, as a timeline in gold.',
    to: '/anniversary',
    rotate: 2.2,
    tapeRotate: 4,
  },
  {
    id: 'proposal',
    title: 'Proposal',
    price: '₹199',
    caption: 'Music, your photos and a question with a Yes button.',
    to: '/surprise',
    rotate: 1.4,
    tapeRotate: -5,
  },
  {
    id: 'apology',
    title: 'Apology',
    price: '₹199',
    caption: 'Sorry, in your words, with one question at the end.',
    to: '/apology',
    rotate: -2.0,
    tapeRotate: 3,
  },
  {
    id: 'puzzle',
    title: 'Photo puzzle',
    price: '₹199',
    caption: 'Your photo, scrambled. They solve it to read your note.',
    to: '/puzzle',
    rotate: 1.8,
    tapeRotate: -4,
  },
  {
    id: 'rakshabandhan',
    title: 'Raksha Bandhan',
    caption: 'A shut door and an unlit diya.',
    to: '/coming-soon?product=rakshabandhan',
    rotate: -1.5,
    tapeRotate: 5,
    soon: true,
  },
];

export function OccasionWall() {
  const [showAll, setShowAll] = useState(false);

  return (
    <section
      id="gifts"
      className="om-dots relative px-5 py-12 md:px-12 md:py-20 2xl:px-14 2xl:py-24"
    >
      <div className="mx-auto max-w-[1080px] xl:max-w-[1240px] 2xl:max-w-[1360px]">
        <h2 className="font-display text-[31px] leading-[1.08] font-normal tracking-[-0.01em] text-balance text-[#1A1A2E] md:text-[46px] xl:text-[50px]">
          Pick the occasion
        </h2>
        <p className="mt-2.5 max-w-[44ch] text-[16px] text-[#4A4A6A] md:text-[18px]">
          Seven ready today. One more on the way.
        </p>

        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 md:gap-x-8 md:gap-y-11 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-12">
          {OCCASIONS.map((item, idx) => {
            const visibilityClass = showAll
              ? 'block'
              : idx >= 6
                ? 'hidden lg:block'
                : idx >= 4
                  ? 'hidden md:block'
                  : 'block';

            return (
              <Link
                key={item.id}
                to={item.to}
                className={`om-pola group ${visibilityClass}`}
                style={{ transform: `rotate(${item.rotate}deg)` }}
              >
                <span
                  aria-hidden="true"
                  className="om-tape"
                  style={{ rotate: `${item.tapeRotate}deg` }}
                />

                {item.soon && (
                  <span className="pointer-events-none absolute top-4 -right-2 z-10 rotate-12 bg-[#1A1A2E] px-2.5 py-1 font-sans text-[9.5px] font-semibold tracking-[0.1em] text-white uppercase shadow-sm">
                    coming soon
                  </span>
                )}

                <OccasionArtwork id={item.id} title={item.title} />

                <div className="mt-2 flex items-baseline justify-between gap-2 text-[14px] font-semibold text-[#1A1A2E]">
                  <span>{item.title}</span>
                  {item.price && <span className="font-bold tabular-nums">{item.price}</span>}
                </div>
                <p className="mt-0.5 font-hand text-[12.5px] leading-[1.3] font-medium text-[#C2185B]">
                  {item.caption}
                </p>
              </Link>
            );
          })}
        </div>

        {/* Show more toggle on mobile & tablet */}
        <div className="mt-9 flex justify-center lg:hidden">
          <button
            type="button"
            onClick={() => setShowAll((s) => !s)}
            aria-expanded={showAll}
            className="om-btn-ghost"
          >
            <span>{showAll ? 'Show less' : 'Show more'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-300 ${showAll ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
