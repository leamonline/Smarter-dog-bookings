import React from 'react';
import { additionalServices, services, sizeBands } from '../constants/servicesData';

const ROWS = [...services, additionalServices.puppyIntro];
const COLUMNS = 'md:grid-cols-[minmax(0,1fr)_84px_84px_84px] md:gap-x-4';

export const ServiceIcon = ({ name, className = 'w-14 h-14' }) => (
    <picture className="block shrink-0">
        <source srcSet={`/assets/icons/${name}.webp`} type="image/webp" />
        <img src={`/assets/icons/${name}.jpg`} alt="" width="56" height="56" loading="lazy" className={`${className} rounded-full object-cover`} />
    </picture>
);

/** Guide prices for each service in the three size bands. `detailed` is for /services. */
const GuidePrices = ({ detailed = false }) => (
    <div>
        <dl className="grid gap-1 md:grid-cols-3 md:gap-6 text-small mb-6">
            {sizeBands.map((band) => (
                <div key={band.id} className="flex md:block gap-2">
                    <dt className="font-semibold w-16 shrink-0 md:w-auto">{band.label}</dt>
                    <dd className="text-quiet">{band.examples}</dd>
                </div>
            ))}
        </dl>

        <div className="bg-white rounded-panel shadow-rest px-5 sm:px-7">
            <div aria-hidden="true" className={`hidden md:grid ${COLUMNS} pt-5 text-note font-medium text-quiet text-right`}>
                <span />
                {sizeBands.map((band) => <span key={band.id}>{band.label}</span>)}
            </div>
            <ul className="divide-y divide-line">
                {ROWS.map((service) => (
                    <li key={service.title} className={`py-5 md:grid ${COLUMNS} md:items-center`}>
                        <div className="flex gap-4 items-start">
                            <ServiceIcon name={service.icon} />
                            <div className="min-w-0">
                                <h3 className="title text-[17px] md:text-[19px]">{service.title}</h3>
                                <p className="mt-1 text-small text-quiet max-w-[56ch]">{detailed ? service.description : service.short}</p>
                                {detailed && service.bestFor && <p className="mt-2 text-small"><span className="font-semibold">Best for:</span> {service.bestFor.charAt(0).toLowerCase() + service.bestFor.slice(1)}</p>}
                            </div>
                        </div>
                        <dl className="mt-4 md:mt-0 grid grid-cols-3 gap-2 md:contents">
                            {sizeBands.map((band) => {
                                const price = service.prices[band.id];
                                return (
                                    <div key={band.id} className="max-md:rounded-control max-md:bg-paper-deep max-md:px-3 max-md:py-2 md:text-right">
                                        <dt className="text-note text-quiet md:sr-only">{band.label}</dt>
                                        <dd className="text-[17px] md:text-[19px] font-semibold tabular-nums">
                                            {price ? `£${price}` : <><span aria-hidden="true">–</span><span className="sr-only">Not available</span></>}
                                        </dd>
                                    </div>
                                );
                            })}
                        </dl>
                    </li>
                ))}
            </ul>
        </div>
        <p className="mt-4 text-small text-quiet max-w-[70ch]">
            These are guide prices to start from. The final price depends on your dog’s coat and what you’d like done.
        </p>
    </div>
);

/** The three quick visits nobody needs to book. */
export const WalkIns = () => (
    <div>
        <h3 className="title text-[22px]">Walk-ins, no booking needed</h3>
        <p className="mt-2 text-body text-quiet">Pop in Monday to Wednesday before 1pm. £10 each.</p>
        <ul className="mt-5 grid gap-5 md:grid-cols-3 md:gap-8">
            {additionalServices.walkIn.items.map((item) => (
                <li key={item.name} className="flex gap-4 items-start">
                    <ServiceIcon name={item.icon} />
                    <div className="min-w-0">
                        <h4 className="title text-[17px]">{item.name}</h4>
                        <p className="mt-1 text-small text-quiet">{item.desc}</p>
                    </div>
                </li>
            ))}
        </ul>
    </div>
);

export default GuidePrices;
