import { AboutSection } from '@/components/landing/AboutSection';
import { AdviceExplorerSection } from '@/components/landing/AdviceExplorer/AdviceExplorerSection';
import { ConsultationSection } from '@/components/landing/ConsultationSection';
import { DisclosuresSection } from '@/components/landing/DisclosuresSection';
import { FaqSection } from '@/components/landing/FaqSection';
import { HeroSection } from '@/components/landing/HeroSection';
import { HomeClientEffects } from '@/components/landing/HomeClientEffects';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { ImplementationSection } from '@/components/landing/ImplementationSection';
import { PricingSection } from '@/components/landing/PricingSection';
import { RegistrationStrip } from '@/components/landing/RegistrationStrip';
import { WhatYouReceiveSection } from '@/components/landing/WhatYouReceiveSection';
import { WhoItsForSection } from '@/components/landing/WhoItsForSection';

export default function HomePage() {
  return (
    <>
      <HomeClientEffects />
      <HeroSection />
      <RegistrationStrip />
      <WhoItsForSection />
      <WhatYouReceiveSection />
      <AdviceExplorerSection />
      <HowItWorksSection />
      <ImplementationSection />
      <PricingSection />
      <FaqSection />
      <ConsultationSection />
      <AboutSection />
      <DisclosuresSection />
    </>
  );
}
