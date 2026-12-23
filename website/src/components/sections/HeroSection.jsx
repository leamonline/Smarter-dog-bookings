import React from 'react';
import { colors } from '../../constants/colors';
import DogPhoto from '../DogPhoto';
import HolidayNoticeCard from '../HolidayNoticeCard';
import { GOOGLE_RATING, FOUNDED_YEAR } from '../../constants/salonFacts';

const HeroSection = ({ onBookClick }) => (
    <section className="px-5 sm:px-8 pt-28 md:pt-36 pb-6 md:pb-10">
        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div>
                <h1 className="title font-bold! text-[clamp(2.25rem,11vw,3rem)] sm:text-[clamp(2.25rem,1rem+3.1vw,3.6rem)] leading-[1.08]! tracking-[-0.025em]!">
                    Come scruffy.<br />
                    Leave{' '}
                    <span className="relative inline-block">
                        gorgeous.
                        {/* The flyer's yellow swash, under one word and clear of the
                            descenders; it draws in once (off under reduced motion). */}
                        <svg aria-hidden="true" className="swash-draw absolute left-0 w-full h-[0.2em]" style={{ bottom: '-0.26em' }} viewBox="0 0 200 12" preserveAspectRatio="none" fill="none">
                            <path d="M3 8 Q 60 3, 110 6.5 T 197 5" pathLength="1" stroke={colors.yellow} strokeWidth="5" strokeLinecap="round" fill="none" />
                        </svg>
                    </span>
                </h1>

                <p className="mt-8 text-body lg:text-[19px] text-quiet max-w-[38ch]">
                    Over 40 years grooming dogs across Ashton-under-Lyne and Tameside. Nervous, elderly and wriggly dogs welcome. No fuss, no rushing.
                </p>

                {/* Scheduled holiday notice, only when the booking diary confirms it */}
                <HolidayNoticeCard onBookClick={onBookClick}>
                    {/* The sticky bar carries this action on small screens. */}
                    <div className="mt-8 max-md:hidden">
                        <button type="button" onClick={() => onBookClick('Hero Section')} className="btn btn-lead">
                            Book your dog online
                        </button>
                    </div>
                </HolidayNoticeCard>

                <p className="mt-6 text-small font-medium">
                    <span aria-hidden="true">★ </span>{GOOGLE_RATING} on Google, and here since {FOUNDED_YEAR}
                </p>
            </div>

            <DogPhoto
                name="client-dog-3"
                alt="A freshly groomed white poodle cross leaning over the salon door, looking very pleased"
                sharp
                sizes="(min-width: 1024px) 520px, (min-width: 640px) 45vw, 92vw"
                loading="eager"
                fetchPriority="high"
                className="w-full aspect-[5/4] sm:aspect-[4/5] object-cover rounded-panel"
            />
        </div>
    </section>
);

export default HeroSection;
