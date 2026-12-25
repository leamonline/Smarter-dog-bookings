import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { colors } from '../../constants/colors';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Navigation from '../sections/Navigation';
import FooterSection from '../sections/FooterSection';
import DogSilhouette from '../DogSilhouette';
import { useSalonFacts } from '../../hooks/useSalonFacts';
import { formatTime12h, whatsAppUrl } from '../../constants/salonFacts';

const SUPPORT_TITLE = 'App support — Smarter Dog Grooming';
const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const formatDaySpan = (days) => (
    days.length > 1 ? `${days[0]} to ${days[days.length - 1]}` : days[0]
);

const formatTypicalHoursSentence = (businessHours) => {
    const openDays = DAY_ORDER.filter((day) => businessHours?.[day] && !businessHours[day].closed);
    if (openDays.length === 0) {
        return 'We are currently closed.';
    }
    const closedDays = DAY_ORDER.filter((day) => !businessHours?.[day] || businessHours[day].closed);
    const first = businessHours[openDays[0]];
    const last = businessHours[openDays[openDays.length - 1]];
    const hoursRange = `${formatTime12h(first.open)} to ${formatTime12h(last.close)}`;
    const closedSuffix = closedDays.length > 0
        ? ` We are usually closed ${formatDaySpan(closedDays)}.`
        : '';
    return `${formatDaySpan(openDays)}, ${hoursRange}.${closedSuffix}`;
};

const linkClass = 'underline underline-offset-4 hover:opacity-70';
const linkStyle = { color: colors.cyanText };

const Section = ({ title, children }) => (
    <section className="py-8 sm:py-10 border-t first:border-t-0" style={{ borderColor: colors.offWhite }}>
        <h2 className="heading-font font-bold text-2xl mb-4 text-balance" style={{ color: colors.plum }}>{title}</h2>
        <div className="body-font space-y-4" style={{ color: colors.inkMuted }}>{children}</div>
    </section>
);

const SupportPage = ({ onBookClick }) => {
    const [isLoaded, setIsLoaded] = useState(false);
    const facts = useSalonFacts();

    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useDocumentTitle(SUPPORT_TITLE, true);

    const addressLines = [
        facts.businessName,
        ...String(facts.businessAddress || '').split(',').map((line) => line.trim()).filter(Boolean),
    ];

    return (
        <div className="min-h-screen" style={{ backgroundColor: colors.offWhite }}>
            <Navigation isLoaded={isLoaded} onBookClick={onBookClick} />

            <main id="main-content" className="[overflow-wrap:anywhere]">
                <div className="relative overflow-hidden pt-32 pb-12 lg:pt-44 lg:pb-16 px-6 text-center">
                    <div className="hidden lg:block absolute top-20 left-20 opacity-10 pointer-events-none" aria-hidden="true">
                        <DogSilhouette color={colors.inkMuted} className="w-64 h-auto -rotate-12" />
                    </div>
                    <h1 className="relative heading-font font-bold text-4xl md:text-5xl lg:text-6xl mb-6 text-balance" style={{ color: colors.plum }}>
                        App support
                    </h1>
                    <p className="relative body-font max-w-2xl mx-auto text-pretty" style={{ color: colors.inkMuted }}>
                        If you need a hand with the Smarter Dog Grooming iPhone app, or with a booking you have made in it, you can reach us using the details below. We are a small independent salon in Ashton-under-Lyne, and we read everything that comes in.
                    </p>
                </div>

                <div className="max-w-3xl mx-auto px-6 pb-16 space-y-6">
                    <div className="grid gap-6 sm:grid-cols-2 text-center">
                        <section className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
                            <h2 className="heading-font font-bold text-2xl mb-4" style={{ color: colors.plum }}>WhatsApp</h2>
                            <a
                                href={whatsAppUrl(facts.businessPhone)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block px-6 py-4 rounded-full font-bold text-lg transition-opacity hover:opacity-90"
                                style={{ backgroundColor: colors.whatsapp, color: colors.plum }}
                            >
                                Message us on WhatsApp
                            </a>
                            <p className="body-font mt-4" style={{ color: colors.inkMuted }}>
                                Messages only. There is no phone line.
                            </p>
                        </section>
                        <section className="bg-white rounded-2xl shadow-sm p-6 sm:p-8">
                            <h2 className="heading-font font-bold text-2xl mb-4" style={{ color: colors.plum }}>Email</h2>
                            <a
                                href={`mailto:${facts.businessEmail}`}
                                className={`body-font inline-flex items-center justify-center min-h-14 max-w-full font-semibold ${linkClass}`}
                                style={linkStyle}
                            >
                                {facts.businessEmail}
                            </a>
                        </section>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm px-6 sm:px-10">
                        <Section title="The app">
                            <p>
                                If something in the app is not working, please tell us which iPhone and which version of the app you are using, and what you were trying to do. We will help as quickly as we can.
                            </p>
                            <p>
                                With the app you can sign in to view your upcoming appointments and keep your dogs’ details up to date. Booking new appointments, managing changes, and messaging us continue on{' '}
                                <Link to="/" className={linkClass} style={linkStyle}>smarterdog.co.uk</Link>
                                {' '}or WhatsApp.
                            </p>
                        </Section>
                        <Section title="Your account">
                            <p>You sign in with your mobile number and a password, or with a one-time code sent by SMS.</p>
                            <p>To delete your customer account, email or message us and we will help.</p>
                        </Section>
                        <Section title="Privacy">
                            <p>
                                Our privacy policy is at{' '}
                                <Link to="/privacy" className={linkClass} style={linkStyle}>smarterdog.co.uk/privacy</Link>
                                . It explains what we collect in the app and how we use it.
                            </p>
                        </Section>
                        <Section title="Typical salon hours">
                            <p>
                                {formatTypicalHoursSentence(facts.businessHours)} We close on bank holidays and often open the Thursday after instead. If you are unsure, please check{' '}
                                <Link to="/" className={linkClass} style={linkStyle}>smarterdog.co.uk</Link>
                                {' '}or message us.
                            </p>
                        </Section>
                        <Section title="Post">
                            <address className="not-italic">
                                {addressLines.map((line) => <span key={line} className="block">{line}</span>)}
                            </address>
                        </Section>
                    </div>
                </div>

                <div className="px-6 py-16 text-center" style={{ backgroundColor: colors.blueBand, color: 'white' }}>
                    <p className="heading-font font-semibold text-2xl">Thank you for visiting us.</p>
                </div>
            </main>

            <FooterSection onBookClick={onBookClick} />
        </div>
    );
};

export default SupportPage;
