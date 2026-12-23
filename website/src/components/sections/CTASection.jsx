import React from 'react';
import { colors } from '../../constants/colors';
import { useSalonFacts } from '../../hooks/useSalonFacts';
import { whatsAppUrl, formatTime12h } from '../../constants/salonFacts';

const OPEN_DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const openHoursSentence = (businessHours) => {
    const openDays = OPEN_DAY_ORDER.filter((day) => businessHours?.[day] && !businessHours[day].closed);
    if (openDays.length === 0) return "We're open — message us for hours and availability.";
    const first = businessHours[openDays[0]];
    const last = businessHours[openDays[openDays.length - 1]];
    const range = openDays.length > 1 ? `${openDays[0]} to ${openDays[openDays.length - 1]}` : openDays[0];
    return `We're open ${range}, ${formatTime12h(first.open)} – ${formatTime12h(last.close)} in Ashton-under-Lyne. Slots go fast — get yours booked in.`;
};

// The one brand-blue band left on the page: the closing invitation.
const CTASection = ({ onBookClick }) => {
    const facts = useSalonFacts();

    return (
        <section className="px-5 sm:px-8 py-16 md:py-24 text-white" style={{ backgroundColor: colors.blueBand }}>
            <div className="max-w-5xl mx-auto">
                <h2 className="title text-[34px] md:text-[44px]">Ready for their pamper?</h2>
                <p className="mt-4 text-body md:text-[19px] max-w-[58ch]">{openHoursSentence(facts.businessHours)}</p>
                <p className="mt-3 text-body max-w-[58ch]">
                    New here? You&apos;ll set up an account first, and we check new sign-ups on salon days (Monday to Wednesday) before your first booking.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <button type="button" onClick={() => onBookClick('CTA Section')} className="btn btn-lead">
                        Book online
                    </button>
                    <a
                        href={whatsAppUrl(facts.businessPhone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn border-2 border-white hover:bg-white/10"
                    >
                        WhatsApp us
                    </a>
                </div>
            </div>
        </section>
    );
};

export default CTASection;
