import React from 'react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Navigation from '../sections/Navigation';
import Section from '../sections/Section';
import OpeningSection from '../sections/OpeningSection';
import CTASection from '../sections/CTASection';
import FooterSection from '../sections/FooterSection';
import GuidePrices, { WalkIns } from '../GuidePrices';
import ProcessTimeline from '../ProcessTimeline';
import GuideLinks from '../GuideLinks';
import { timeline } from '../../constants/servicesData';
import { goToBooking } from '../../utils/booking';

const book = () => goToBooking('Services Page');

const ServicesPage = () => {
    useDocumentTitle('Services');

    return (
        <div className="min-h-screen bg-paper text-ink">
            <Navigation isLoaded onBookClick={book} />

            <main id="main-content">
                <header className="px-5 sm:px-8 pt-32 md:pt-40">
                    <div className="max-w-5xl mx-auto">
                        <h1 className="title text-[34px] md:text-[48px] leading-[1.1]!">How we look after your dog</h1>
                        <p className="mt-4 text-body md:text-[19px] text-quiet max-w-[52ch]">
                            Calm, careful grooming shaped around your dog's coat, temperament, and comfort.
                        </p>
                        <button type="button" onClick={book} className="btn btn-lead mt-7">Book online</button>
                    </div>
                </header>

                <Section title="Guide prices by size">
                    <GuidePrices detailed />
                    <div className="mt-12"><WalkIns /></div>
                </Section>

                <Section title="What to expect on the day" intro="We take things at your dog's pace. Here's how a typical visit flows.">
                    <ProcessTimeline steps={timeline} />
                </Section>

                <OpeningSection onBookClick={book} />

                <section className="px-5 sm:px-8 pb-16 md:pb-24">
                    <div className="max-w-5xl mx-auto">
                        <GuideLinks heading="More about how we groom" />
                    </div>
                </section>

                <CTASection onBookClick={book} />
            </main>

            <FooterSection />
        </div>
    );
};

export default ServicesPage;
