import React from 'react';
import Section from './Section';
import { useSalonFacts } from '../../hooks/useSalonFacts';

const TRAVEL_NOTES = [
    { town: 'Ashton-under-Lyne', eta: '5 min' },
    { town: 'Dukinfield', eta: '8 min' },
    { town: 'Stalybridge', eta: '10 min' },
    { town: 'Denton', eta: '12 min' },
    { town: 'Mossley', eta: '14 min' },
    { town: 'Hyde', eta: '15 min' },
];

const LocationCredibilitySection = () => {
    const isTest = typeof window !== 'undefined' && window.IS_TEST;
    const facts = useSalonFacts();
    const encodedAddress = encodeURIComponent(facts.businessAddress);

    return (
        <Section title="Easy to find" intro={facts.businessAddress}>
            <div className="bg-white rounded-panel shadow-rest overflow-hidden">
                {isTest ? (
                    <div className="h-64 grid place-items-center bg-paper-deep text-body">Interactive map preview</div>
                ) : (
                    <iframe
                        title="Smarter Dog Grooming Salon map location"
                        src={`https://www.google.com/maps?q=${encodedAddress}&output=embed`}
                        className="block w-full h-64 md:h-80 bg-paper-deep"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    />
                )}
                <div className="p-5 sm:p-7 grid gap-8 md:grid-cols-2 md:gap-12">
                    <div>
                        <h3 className="title text-[19px]">Parking and drop-off</h3>
                        <ul className="mt-3 space-y-2 text-body text-quiet">
                            <li>Free street parking on Kings Road and the side streets.</li>
                            <li>Easy kerbside drop-off for nervous or elderly dogs.</li>
                            <li>A flat entrance and a quick handover, to keep arrivals calm.</li>
                        </ul>
                        <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-quiet mt-6"
                        >
                            Get directions
                        </a>
                    </div>
                    <div>
                        <h3 className="title text-[19px]">Typical travel times</h3>
                        <dl className="mt-2 grid min-[390px]:grid-cols-2 gap-x-8 text-small sm:text-body">
                            {TRAVEL_NOTES.map((entry) => (
                                <div key={entry.town} className="flex justify-between gap-3 py-2 border-b border-line">
                                    <dt className="text-quiet">{entry.town}</dt>
                                    <dd className="tabular-nums whitespace-nowrap">{entry.eta}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </div>
            </div>
        </Section>
    );
};

export default LocationCredibilitySection;
