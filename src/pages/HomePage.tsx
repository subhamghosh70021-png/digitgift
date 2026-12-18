import { useState } from 'react';
import { Header } from '../components/Header';
import { HeroSection } from '../components/HeroSection';
import { OccasionWall } from '../components/OccasionWall';
import { HowItWorksSection } from '../components/HowItWorksSection';
import { TestimonialsSection } from '../components/TestimonialsSection';
import { FaqChatSection } from '../components/FaqChatSection';
import { WishCtaSection } from '../components/WishCtaSection';
import { Footer } from '../components/Footer';

export function HomePage() {
  const [heroName, setHeroName] = useState('');

  return (
    <div className="flex min-h-screen flex-col bg-[#FFF9FB]">
      <Header />
      <main className="flex-1">
        <HeroSection name={heroName} onNameChange={setHeroName} />
        <OccasionWall />
        <HowItWorksSection />
        <TestimonialsSection />
        <FaqChatSection />
        <WishCtaSection />
      </main>
      <Footer showHelpPostcard />
    </div>
  );
}
