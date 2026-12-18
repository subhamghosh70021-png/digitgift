import { useState } from 'react';
import { CakeIllustration } from './CakeIllustration';
import { Link } from '../lib/router';
import { fireConfetti } from '../lib/confetti';
import { sound } from '../lib/sound';

export function WishCtaSection() {
  const [blownOut, setBlownOut] = useState(false);

  const handleToggleFlame = () => {
    if (!blownOut) {
      setBlownOut(true);
      sound.playBlow();
      fireConfetti(48, 0.55);
    } else {
      setBlownOut(false);
      sound.playSparkle();
    }
  };

  return (
    <section className="bg-[#FFF5F7] px-5 pt-12 pb-6 md:px-12 md:pt-20 md:pb-10 2xl:px-14">
      <div className="mx-auto grid max-w-[1080px] items-center gap-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-14 xl:max-w-[1240px] 2xl:max-w-[1360px]">
        <div className="flex flex-col items-center">
          <p className="mb-2 text-center font-hand text-[15px] font-medium text-[#C2185B]">
            {blownOut ? 'wish made — now send theirs' : 'make a wish, then tap the flame'}
          </p>
          <CakeIllustration
            flavor="strawberry"
            lit={!blownOut}
            blownOut={blownOut}
            interactive
            onCandleClick={handleToggleFlame}
            size="md"
          />
        </div>

        <div className="text-center md:text-left">
          <h2 className="font-display text-[31px] leading-[1.08] font-normal tracking-[-0.01em] text-balance text-[#1A1A2E] md:text-[46px] xl:text-[50px]">
            Make a wish first.
          </h2>
          <p className="mx-auto mt-3 max-w-[44ch] text-[16px] leading-[1.55] text-[#4A4A6A] md:mx-0 md:text-[18.5px]">
            On the birthday gift, a countdown holds it until 12:00 am if they tap the link early.
            ₹199, ready the moment you pay.
          </p>
          <div className="mt-6">
            <Link to="/birthday" className="om-btn">
              Make a birthday gift
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
