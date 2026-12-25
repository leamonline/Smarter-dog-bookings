import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { colors } from '../../constants/colors';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Navigation from '../sections/Navigation';
import FooterSection from '../sections/FooterSection';
import DogSilhouette from '../DogSilhouette';
import { useSalonFacts } from '../../hooks/useSalonFacts';
import { whatsAppUrl } from '../../constants/salonFacts';
import { salonFaqGroups } from '../../seo/publicSeo';
import GuideLinks from '../GuideLinks';

// A native disclosure: it works before the JavaScript loads, says whether it is
// open, grows to fit any text size, and find-in-page can open it.
const Question = ({ faq }) => (
    <details className="faq group bg-white rounded-2xl shadow-sm">
        <summary className="flex justify-between items-center gap-4 p-5 sm:p-6 cursor-pointer rounded-2xl">
            <h3 className="heading-font font-semibold text-lg min-w-0 [overflow-wrap:anywhere]" style={{ color: colors.plum }}>
                {faq.question}
            </h3>
            <svg
                viewBox="0 0 24 24"
                className="w-6 h-6 shrink-0 transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                fill="none"
                stroke={colors.cyanText}
                strokeWidth="2.5"
                strokeLinecap="round"
                aria-hidden="true"
            >
                <path d="M12 5v14M5 12h14" />
            </svg>
        </summary>
        <div className="px-5 sm:px-6 pb-6">
            <p className="body-font" style={{ color: colors.inkMuted }}>{faq.answer}</p>
            {faq.link && (
                <Link
                    to={faq.link.to}
                    className="body-font inline-flex items-center min-h-11 mt-2 font-semibold underline"
                    style={{ color: colors.cyanText }}
                >
                    {faq.link.label}
                </Link>
            )}
        </div>
    </details>
);

const FAQPage = ({ onBookClick }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const facts = useSalonFacts();

    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useDocumentTitle('FAQ');

    return (
        <div className="min-h-screen" style={{ backgroundColor: colors.offWhite }}>
            <Navigation isLoaded={isLoaded} onBookClick={onBookClick} />

            <main id="main-content">
                <div className="relative overflow-hidden pt-32 pb-12 lg:pt-44 lg:pb-16 px-6 text-center">
                    <div className="hidden lg:block absolute top-20 left-20 opacity-10 pointer-events-none" aria-hidden="true">
                        <DogSilhouette color={colors.inkMuted} className="w-64 h-auto -rotate-12" />
                    </div>
                    <h1 className="relative heading-font font-bold text-4xl md:text-5xl lg:text-6xl mb-6 text-balance" style={{ color: colors.plum }}>
                        Frequently Asked Questions
                    </h1>
                    <p className="relative body-font max-w-2xl mx-auto text-balance" style={{ color: colors.inkMuted }}>
                        What people ask us most, especially before a first visit or with a nervous dog.
                    </p>
                </div>

                <div className="max-w-5xl mx-auto px-6 pb-16 space-y-12">
                    {salonFaqGroups(facts).map((group) => (
                        <section key={group.title} aria-label={group.title} className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
                            <h2 className="heading-font font-bold text-2xl md:text-3xl mb-5 lg:pt-4" style={{ color: colors.plum }}>
                                {group.title}
                            </h2>
                            <div className="space-y-3">
                                {group.faqs.map((faq) => <Question key={faq.id} faq={faq} />)}
                            </div>
                        </section>
                    ))}
                    <div className="lg:pl-60">
                        <GuideLinks heading="More about how we groom" />
                    </div>
                </div>

                <div className="px-6 py-16 text-center" style={{ backgroundColor: colors.blueBand, color: 'white' }}>
                    <h2 className="heading-font font-bold text-3xl md:text-4xl mb-4 text-balance">Still wondering about something?</h2>
                    <p className="body-font mb-8">Send us a message. We're happy to help.</p>
                    {/* The question above is answered by a message, so WhatsApp leads
                        (audit N-14). Booking stays beside it and in the sticky bar. */}
                    <div className="flex flex-wrap justify-center gap-4">
                        <a
                            href={whatsAppUrl(facts.businessPhone)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-8 py-4 rounded-full font-bold text-lg transition-opacity hover:opacity-90"
                            style={{ backgroundColor: colors.whatsapp, color: colors.plum }}
                        >
                            WhatsApp us
                        </a>
                        <button
                            type="button"
                            onClick={() => onBookClick?.('FAQ Page')}
                            className="px-8 py-4 rounded-full font-bold text-lg transition-opacity hover:opacity-90"
                            style={{ backgroundColor: colors.yellow, color: colors.plum }}
                        >
                            Book online
                        </button>
                    </div>
                </div>
            </main>

            <FooterSection onBookClick={onBookClick} />
        </div>
    );
};

export default FAQPage;
