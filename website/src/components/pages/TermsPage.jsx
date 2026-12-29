import React, { useState, useEffect } from 'react';
import { colors } from '../../constants/colors';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Navigation from '../sections/Navigation';
import FooterSection from '../sections/FooterSection';
import DogSilhouette from '../DogSilhouette';
import { useSalonFacts } from '../../hooks/useSalonFacts';
import { whatsAppUrl } from '../../constants/salonFacts';

const sectionId = (title) => title.toLowerCase().replace(/[^a-z]+/g, '-');

const SectionLinks = ({ sections }) => (
    <nav aria-label="On this page">
        <ul>
            {sections.map(({ title }) => (
                <li key={title}>
                    <a
                        href={`#${sectionId(title)}`}
                        className="body-font flex items-center min-h-11 py-1 text-base! leading-snug! underline-offset-4 hover:underline"
                        style={{ color: colors.cyanText }}
                    >
                        {title}
                    </a>
                </li>
            ))}
        </ul>
    </nav>
);

const TermsPage = ({ onBookClick }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const facts = useSalonFacts();

    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useDocumentTitle('Terms & Conditions');

    const sections = [
        {
            title: "Appointments & Arrival",
            items: [
                "Please arrive on time for your appointment. We work in 30-minute arrival windows to keep the day running smoothly.",
                "Late arrivals may need to be rescheduled if they impact the next appointment.",
                "Dogs must be collected promptly when notified."
            ]
        },
        {
            // Owner's wording, 24 November 2026, clarified 25 December 2026 (ADR 015). Keep it word for word.
            // The deposit lines follow the owner's 28 December 2026 decisions (#1640), not the November wording.
            title: "Cancellations & No-Shows",
            intro: "We know life doesn't always go to plan! If you need to cancel your dog's appointment, we'd really appreciate as much notice as possible.",
            items: [
                "You can cancel online any time before the day of your appointment.",
                "Cancellations on the day and missed appointments both count as no-shows.",
                "Two no-shows in 12 months means a £10 deposit to secure future bookings. This will be taken off the cost of the groom.",
                "If you've paid a deposit and cancel at least 24 hours before your appointment, you can choose a full refund or credit on your account. With less notice, we'll normally keep the deposit. This doesn't affect your legal rights."
            ],
            outro: [
                "Giving us a little notice means we can offer your appointment to another dog who might be waiting for a pamper.",
                "Thank you for your understanding and for supporting our little salon."
            ]
        },
        {
            title: "Grooming Services",
            items: [
                "You can book a Full Groom, Bath & Brush, Bath & De-shed or Puppy Groom. Flea bath, sensitive shampoo and anal glands can be added when you book.",
                "Nail trims and ear cleaning are included within a full groom or available as walk-in services.",
                "Anal gland expression is not included in a full groom. It is an extra £10, or available as a walk-in service.",
                "Final grooming style depends on the dog's coat condition, behaviour, and overall welfare at the time of the appointment."
            ]
        },
        {
            title: "Coat Condition & Matted Fur",
            items: [
                "Severely matted coats may require clipping short for the welfare of the dog.",
                "Matted or compacted coats increase the risk of skin irritation and uncovering pre-existing issues.",
                "We will always prioritise comfort and safety over style.",
                "Additional charges may apply for de-matting or matted coat grooming."
            ]
        },
        {
            title: "Behaviour & Safety",
            items: [
                "If a dog shows extreme distress or aggression, we may stop the groom for safety reasons.",
                "In these cases, charges may still apply for the time spent.",
                "Some decisions are made at check-in on a case-by-case basis."
            ]
        },
        {
            title: "Health & Medical Conditions",
            items: [
                "Owners must inform us of any medical, behavioural, or mobility issues before the appointment.",
                "Puppies must have had their second vaccinations before their appointment.",
                "For all other dogs, we strongly recommend that vaccinations are up to date, but this remains the owner's responsibility.",
                "We are not a veterinary practice. If a dog becomes unwell or an emergency occurs, we will contact you immediately. If required, we may use the local vet we work with."
            ]
        },
        {
            title: "Fleas",
            items: [
                "If fleas are found, a flea bath will be given automatically and an additional fee will apply.",
                "You may be asked to rebook after appropriate at-home flea treatment."
            ]
        },
        {
            title: "Senior Dogs & Special Requirements",
            items: [
                "Older dogs or dogs with additional needs will be groomed at their own pace.",
                "Welfare comes first, and adjustments may be made to the groom if necessary."
            ]
        },
        {
            title: "Payments",
            items: [
                "We accept cash and card payments via Square.",
                "Receipts can be emailed upon request.",
                "All payments must be made at the time of collection."
            ]
        },
        {
            title: "Photography & Social Media",
            items: [
                "We'll only share photos of your dog on our social media or in our grooming portfolio if you've given us permission first.",
                "If you would prefer us not to take photos at all, please let us know at check-in."
            ]
        },
        {
            title: "Liability",
            items: [
                "While every care is taken, grooming carries inherent risks (e.g., minor nicks, clipper rash, uncovering hidden skin conditions).",
                "Smarter Dog Grooming Salon is not liable for issues arising from undisclosed medical or behavioural conditions, severely matted coats, or flea infestations."
            ]
        },
        {
            title: "Owner Responsibility",
            items: [
                "By booking, you confirm that the information provided about your dog is accurate.",
                "Owners remain responsible for their dog's behaviour, health, and wellbeing outside the grooming session."
            ]
        },
        {
            title: "Optional AI Assistant Access",
            items: [
                "Using an AI assistant (such as ChatGPT or another compatible assistant) to view services, prices, opening hours, availability, your dogs, or upcoming appointments is completely optional; our online booking portal at smarterdog.co.uk/book remains available at any time.",
                "Customer AI assistant access is read-only: an assistant cannot book, reschedule, or cancel appointments, take payments, or edit your account details.",
                "Viewing available times through an AI assistant does not hold a slot. All bookings, reschedules, and cancellations must be completed through smarterdog.co.uk/book or directly with the salon under our standard policies.",
                "You may disconnect an AI assistant at any time without affecting your existing appointments."
            ]
        }
    ];

    return (
        <div className="min-h-screen" style={{ backgroundColor: colors.offWhite }}>
            <Navigation isLoaded={isLoaded} onBookClick={onBookClick} />

            <main id="main-content">
                <div className="relative overflow-hidden pt-32 pb-12 lg:pt-44 lg:pb-16 px-6 text-center">
                    <div className="hidden lg:block absolute top-20 left-20 opacity-10 pointer-events-none" aria-hidden="true">
                        <DogSilhouette color={colors.inkMuted} className="w-64 h-auto -rotate-12" />
                    </div>
                    <p className="relative body-font mb-3" style={{ color: colors.inkMuted }}>
                        Policies & Terms
                    </p>
                    <h1 className="relative heading-font font-bold text-4xl md:text-5xl lg:text-6xl mb-6 text-balance" style={{ color: colors.plum }}>
                        Terms & Conditions
                    </h1>
                    <p className="relative body-font max-w-2xl mx-auto text-pretty" style={{ color: colors.inkMuted }}>
                        These guidelines help us keep every dog comfortable and safe while running the salon smoothly. By booking an appointment with Smarter Dog Grooming Salon, you agree to the following:
                    </p>
                </div>

                <div className="max-w-5xl mx-auto px-6 pb-16 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10 lg:items-start">
                    {/* Folded away on small screens, so the terms themselves come first. */}
                    <details className="faq group lg:hidden bg-white rounded-2xl shadow-sm mb-6">
                        <summary className="flex justify-between items-center gap-4 p-5 sm:p-6 cursor-pointer rounded-2xl">
                            <span className="heading-font font-semibold text-lg" style={{ color: colors.plum }}>On this page</span>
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
                        <div className="px-5 sm:px-6 pb-4">
                            <SectionLinks sections={sections} />
                        </div>
                    </details>
                    <div className="hidden lg:block lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:overflow-y-auto">
                        <p className="heading-font font-semibold text-lg mb-2" style={{ color: colors.plum }}>On this page</p>
                        <SectionLinks sections={sections} />
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm px-6 sm:px-10">
                        {sections.map((section) => (
                            <section
                                key={section.title}
                                id={sectionId(section.title)}
                                tabIndex={-1}
                                aria-labelledby={`${sectionId(section.title)}-heading`}
                                className="py-8 sm:py-10 border-t first:border-t-0 scroll-mt-20"
                                style={{ borderColor: colors.offWhite }}
                            >
                                <h2
                                    id={`${sectionId(section.title)}-heading`}
                                    className="heading-font font-bold text-2xl mb-4 text-balance"
                                    style={{ color: colors.plum }}
                                >
                                    {section.title}
                                </h2>
                                <div className="body-font space-y-4" style={{ color: colors.inkMuted }}>
                                    {section.intro && <p>{section.intro}</p>}
                                    <ul className="list-disc pl-5 space-y-3">
                                        {section.items.map((item) => <li key={item}>{item}</li>)}
                                    </ul>
                                    {section.outro?.map((line) => <p key={line}>{line}</p>)}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>

                <div className="px-6 py-16 text-center" style={{ backgroundColor: colors.blueBand, color: 'white' }}>
                    <p className="heading-font font-semibold text-2xl max-w-2xl mx-auto mb-6 text-balance">
                        Thank you for supporting a safe, calm, and welfare-focused grooming environment for every dog who visits us.
                    </p>
                    <p className="body-font">
                        If you have questions about any of these policies, please message us on{' '}
                        <a href={whatsAppUrl(facts.businessPhone)} target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:opacity-80">
                            WhatsApp
                        </a>
                    </p>
                </div>
            </main>

            <FooterSection onBookClick={onBookClick} />
        </div>
    );
};

export default TermsPage;
