import React, { useState, useEffect, useRef } from 'react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Navigation from '../sections/Navigation';
import CTASection from '../sections/CTASection';
import FooterSection from '../sections/FooterSection';
import DogSilhouette from '../DogSilhouette';
import SectionDivider from '../SectionDivider';
import ProcessTimeline from '../ProcessTimeline';
import { colors } from '../../constants/colors';
import { services, sizeBands, timeline, additionalServices, guidePriceNote } from '../../constants/servicesData';
import { goToBooking } from '../../utils/booking';
import GuideLinks from '../GuideLinks';
import { SizePrices } from '../ServiceCard';

const StickerImage = ({ icon }) => (
    <picture>
        <source srcSet={`/assets/icons/${icon}.webp`} type="image/webp" />
        <img src={`/assets/icons/${icon}.jpg`} alt="" width="250" height="250" draggable="false" />
    </picture>
);

// The service's icon as a die-cut sticker, slapped on when it scrolls into
// view. Without JavaScript or with reduced motion it is simply there.
const Sticker = ({ icon, tilt = 0, delay = 0, className = '' }) => {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        const still = window.IS_TEST
            || typeof IntersectionObserver === 'undefined'
            || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (still) return undefined;

        el.classList.add('sticker-waiting');
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            el.classList.replace('sticker-waiting', 'sticker-slap');
            observer.disconnect();
        }, { threshold: 0.4 });
        observer.observe(el);
        return () => {
            observer.disconnect();
            el.classList.remove('sticker-waiting');
        };
    }, []);

    return (
        <div ref={ref} className={`sticker ${className}`} style={{ '--tilt': `${tilt}deg`, '--delay': `${delay}ms` }}>
            <StickerImage icon={icon} />
        </div>
    );
};

// The hero's sticker sheet. Decoration only: on a computer the stickers can be
// picked up and moved, and nothing depends on doing so.
const HERO_STICKERS = [
    { icon: 'full-groom', tilt: -12, place: 'lg:left-[3%] xl:left-[5%] lg:top-[24%] lg:w-40 xl:w-44' },
    { icon: 'maintenance-groom', tilt: 9, place: 'lg:right-[3%] xl:right-[5%] lg:top-[22%] lg:w-40 xl:w-44' },
    { icon: 'puppy-intro', tilt: 7, place: 'lg:left-[8%] xl:left-[15%] lg:top-[60%] lg:w-36' },
    { icon: 'deshedding', tilt: -8, place: 'lg:right-[8%] xl:right-[15%] lg:top-[59%] lg:w-36' },
    { icon: 'nail-trim', tilt: 12, place: 'lg:left-[31%] lg:top-[74%] lg:w-24' },
    { icon: 'ear-cleaning', tilt: -10, place: 'lg:right-[31%] lg:top-[73%] lg:w-24' },
];

const pickUp = (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = event.currentTarget;
    const from = { x: event.clientX - (Number(el.dataset.x) || 0), y: event.clientY - (Number(el.dataset.y) || 0) };
    el.setPointerCapture(event.pointerId);
    el.classList.add('is-held');
    const move = (e) => {
        el.dataset.x = e.clientX - from.x;
        el.dataset.y = e.clientY - from.y;
        el.style.translate = `${el.dataset.x}px ${el.dataset.y}px`;
    };
    const drop = () => {
        el.classList.remove('is-held');
        el.removeEventListener('pointermove', move);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('lostpointercapture', drop, { once: true });
};

const StickerSheet = () => (
    <div className="flex justify-center mt-8 lg:mt-0" aria-hidden="true">
        {HERO_STICKERS.map(({ icon, tilt, place }, index) => (
            <div
                key={icon}
                onPointerDown={pickUp}
                className={`hero-sticker w-[18%] max-w-28 lg:max-w-none -mx-1.5 lg:mx-0 lg:absolute z-20 ${place}`}
            >
                <div className="sticker sticker-slap" style={{ '--tilt': `${tilt}deg`, '--delay': `${350 + index * 170}ms` }}>
                    <StickerImage icon={icon} />
                </div>
            </div>
        ))}
    </div>
);

const DOG_SCALE = { small: 'h-9', medium: 'h-12', large: 'h-16' };

// Lights up one size's price on every service. All the prices stay on show, so
// this only saves looking.
const SizePicker = ({ size, onChange }) => (
    <fieldset className="min-w-0 max-w-4xl mx-auto mb-16 lg:mb-20">
        <legend className="heading-font text-3xl md:text-4xl font-bold mb-6 text-center w-full" style={{ color: colors.plum }}>
            How big is your dog?
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:gap-5">
            {sizeBands.map(({ id, label, examples }) => (
                <label
                    key={id}
                    className="size-choice rounded-3xl px-2 py-4 sm:p-6 text-center cursor-pointer"
                    style={{ backgroundColor: size === id ? colors.yellow : 'white', color: colors.plum }}
                >
                    <input
                        type="radio"
                        name="dog-size"
                        value={id}
                        checked={size === id}
                        onChange={() => onChange(id)}
                        className="sr-only"
                    />
                    <span className="h-16 flex items-end justify-center" aria-hidden="true">
                        <DogSilhouette color={colors.plum} className={`${DOG_SCALE[id]} w-auto`} />
                    </span>
                    <span className="heading-font block font-bold text-lg sm:text-2xl mt-3">{label}</span>
                    <span className="block text-sm sm:text-base mt-1 [overflow-wrap:anywhere]">{examples}</span>
                </label>
            ))}
        </div>
        <p className="body-font text-lg text-center mt-6" style={{ color: colors.plum }}>{guidePriceNote}</p>
    </fieldset>
);

const ServicesPage = () => {
    const [size, setSize] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsLoaded(true), 100);
        return () => clearTimeout(timer);
    }, []);

    useDocumentTitle('Services');

    return (
        <div className="min-h-screen bg-white">
            <Navigation isLoaded={isLoaded} onBookClick={() => goToBooking('Services Page')} />

            <main id="main-content">
                {/* Hero - now care-focused */}
                <div className="pt-32 pb-12 lg:pt-44 lg:pb-40 px-6 text-center relative overflow-hidden" style={{ backgroundColor: colors.offWhite }}>
                    {/* Background Dog */}
                    <div className="absolute top-10 left-0 md:left-20 z-0 opacity-10 pointer-events-none" aria-hidden="true">
                        <DogSilhouette
                            color={colors.inkMuted}
                            className="w-64 h-auto -rotate-12"
                        />
                    </div>

                    <div className="relative z-10">
                        <h1 className="heading-font text-5xl md:text-6xl lg:text-7xl font-bold mb-6 max-w-2xl mx-auto" style={{ color: colors.plum }}>
                            How we look after your dog
                        </h1>
                        <p className="body-font text-xl max-w-2xl lg:max-w-lg mx-auto" style={{ color: colors.inkMuted }}>
                            Calm, careful grooming shaped around your dog's coat, temperament, and comfort.
                        </p>
                        <p className="sticker-hint handwriting text-2xl mt-6" style={{ color: colors.cyanText }} aria-hidden="true">
                            Go on, move the stickers
                        </p>
                    </div>
                    <StickerSheet />
                </div>

                <SectionDivider type="wave" color={colors.cyan} backgroundColor={colors.offWhite} />

                {/* Pricing Tiers */}
                <section className="py-20 px-6" style={{ backgroundColor: colors.cyan }}>
                    <div className="max-w-7xl mx-auto">
                        <SizePicker size={size} onChange={setSize} />
                        <div className="grid md:grid-cols-3 gap-x-4 lg:gap-x-8 gap-y-16 mb-20">
                            {services.map((service, index) => (
                                <div
                                    key={index}
                                    className="service-box relative rounded-3xl p-8 md:p-5 lg:p-8 border-4 transition-transform hover:-translate-y-2 duration-300 flex flex-col shadow-lg"
                                    style={{ borderColor: 'white', backgroundColor: service.bgColor }}
                                >
                                    <Sticker
                                        icon={service.icon}
                                        tilt={[8, -7, 10][index]}
                                        delay={index * 160}
                                        className="absolute -top-12 -right-3 w-32 md:w-24 lg:w-36"
                                    />
                                    <h2 className="heading-font text-2xl font-bold mb-2 min-h-[2.4em] pr-20 md:pr-14 lg:pr-20 leading-tight" style={{ color: colors.plum }}>
                                        {/* Kept whole so "De-shed" never splits at its hyphen */}
                                        {service.title.split(/(\S+-\S+)/).map((part, i) => (
                                            i % 2 ? <span key={i} className="whitespace-nowrap">{part}</span> : part
                                        ))}
                                    </h2>
                                    <div className="mt-2 mb-6"><SizePrices prices={service.prices} highlight={size} /></div>
                                    <p className="body-font text-lg mb-6 text-gray-600 flex-grow leading-relaxed">{service.description}</p>
                                    <p className="body-font text-base italic mb-8 pt-4 border-t border-gray-100" style={{ color: colors.inkMuted }}>
                                        Best for: {service.bestFor}
                                    </p>
                                    <button
                                        onClick={() => goToBooking('Services Page')}
                                        className="w-full py-4 rounded-full font-bold text-lg transition-opacity hover:opacity-90"
                                        style={{
                                            backgroundColor: colors.yellow,
                                            color: colors.plum,
                                        }}
                                    >
                                        Book online
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Additional Services Info */}
                        <div className="grid md:grid-cols-2 gap-x-8 gap-y-16">
                            <div className="service-box relative bg-white rounded-3xl p-8 shadow-lg">
                                <Sticker
                                    icon={additionalServices.puppyIntro.icon}
                                    tilt={-9}
                                    className="absolute -top-12 -right-3 w-32 lg:w-36"
                                />
                                <h3 className="heading-font text-2xl font-bold mb-4 pr-28 min-h-[2em]" style={{ color: colors.plum }}>
                                    {additionalServices.puppyIntro.title}
                                </h3>
                                <p className="body-font text-lg text-gray-600 mb-4 leading-relaxed">
                                    {additionalServices.puppyIntro.description}
                                </p>
                                <p className="body-font text-base italic mb-4" style={{ color: colors.inkMuted }}>
                                    {additionalServices.puppyIntro.tagline}
                                </p>
                                <SizePrices prices={additionalServices.puppyIntro.prices} highlight={size} />
                            </div>
                            <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-lg">
                                <h3 className="heading-font text-2xl font-bold mb-4" style={{ color: colors.plum }}>
                                    {additionalServices.walkIn.title}
                                </h3>
                                <p className="body-font text-lg text-gray-600 mb-4 leading-relaxed">
                                    {additionalServices.walkIn.description}
                                    <br />
                                    <strong>Available:</strong> {additionalServices.walkIn.availability}
                                </p>
                                <ul className="space-y-3 text-lg" style={{ color: colors.plum }}>
                                    {additionalServices.walkIn.items.map((item, idx) => (
                                        <li key={idx} className="service-box flex items-center gap-3 sm:gap-4">
                                            <Sticker icon={item.icon} tilt={[-7, 6, -5][idx]} delay={idx * 140} className="w-14 sm:w-20 shrink-0" />
                                            <span className="heading-font font-semibold flex-grow">{item.name}</span>
                                            <span className="heading-font font-bold text-xl">{item.price}</span>
                                        </li>
                                    ))}
                                </ul>
                                <p className="body-font text-base italic mt-4" style={{ color: colors.inkMuted }}>
                                    {additionalServices.walkIn.tagline}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <SectionDivider type="curve" color={colors.navy} backgroundColor={colors.cyan} />

                {/* What to Expect Timeline */}
                <section className="py-20 px-6" style={{ backgroundColor: colors.navy }}>
                    <div className="max-w-4xl mx-auto">
                        <h2 className="heading-font text-4xl font-bold text-center mb-4 text-white">
                            What to expect on the day
                        </h2>
                        <p className="body-font text-lg text-center text-white mb-16">
                            We take things at your dog's pace. Here's how a typical visit flows.
                        </p>
                        <div className="mt-8">
                            <ProcessTimeline steps={timeline} />
                        </div>
                    </div>
                </section>

                <SectionDivider type="slant" color="white" backgroundColor={colors.navy} />

                <section className="py-16 px-6" style={{ backgroundColor: colors.offWhite }}>
                    <div className="max-w-3xl mx-auto">
                        <GuideLinks heading="More about how we groom" />
                    </div>
                </section>

                <CTASection onBookClick={() => goToBooking('Services Page')} />
            </main>

            <FooterSection />
        </div>
    );
};

export default ServicesPage;
