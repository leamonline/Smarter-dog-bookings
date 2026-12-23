import React from 'react';

import Navigation from './sections/Navigation';
import HeroSection from './sections/HeroSection';
import OpeningSection from './sections/OpeningSection';
import ServicesSection from './sections/ServicesSection';
import AftercareGuidesSection from './sections/AftercareGuidesSection';
import GallerySection from './sections/GallerySection';
import TestimonialsSection from './sections/TestimonialsSection';
import CTASection from './sections/CTASection';
import LocationCredibilitySection from './sections/LocationCredibilitySection';
import FooterSection from './sections/FooterSection';
import HoundslySection from './sections/HoundslySection';

import ScrollToTop from './ScrollToTop';
import MobileQuickActions from './MobileQuickActions';
import LandingPopup from './LandingPopup';

import { goToBooking } from '../utils/booking';

const SmarterDogHomepage = () => {
  return (
    <div className="min-h-screen bg-paper text-ink pb-[var(--booking-bar-height,6rem)] md:pb-0">
      <Navigation isLoaded />
      <main id="main-content">
        <HeroSection onBookClick={goToBooking} />
        <OpeningSection onBookClick={goToBooking} />
        <ServicesSection />
        <GallerySection />
        <TestimonialsSection />
        <AftercareGuidesSection onBookClick={goToBooking} />
        <HoundslySection />
        <LocationCredibilitySection />
        <CTASection onBookClick={goToBooking} />
      </main>
      <FooterSection />
      <MobileQuickActions onBookClick={goToBooking} />

      <ScrollToTop />
      <LandingPopup onBookClick={goToBooking} />
    </div>
  );
};

export default SmarterDogHomepage;
